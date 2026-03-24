import type {
  ISODate,
  OptionId,
  Question,
  QuestionId,
  SessionId,
  VowelId,
} from '@app/models';

import { computed } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
} from '@ngrx/signals';
import {
  addEntities,
  setAllEntities,
  updateEntity,
  withEntities,
} from '@ngrx/signals/entities';

type QuestionStoreLike = Parameters<typeof patchState>[0] & {
  entityMap: () => Record<QuestionId, Question>;
};

const createQuestionQueries = (
  entities: () => Question[],
  entityMap: () => Record<QuestionId, Question>,
): {
  getById: (questionId: QuestionId) => Question | undefined;
  getBySessionId: (sessionId: SessionId) => Question[];
} => ({
  getById(questionId: QuestionId): Question | undefined {
    return entityMap()[questionId];
  },
  getBySessionId(sessionId: SessionId): Question[] {
    return entities().filter(question => question.sessionId === sessionId);
  },
});

/**
 * Updates the sound index for a specific option on a question.
 * @param store The store instance.
 * @param store.entityMap Accessor for the entity record.
 * @param soundUpdateParameters The parameters for the sound index update.
 * @param soundUpdateParameters.optionId The option to update.
 * @param soundUpdateParameters.questionId The question containing the option.
 * @param soundUpdateParameters.soundIndex The new sound index value.
 * @example
 * ```typescript
 * ```
 */
const performOptionSoundUpdate = (
  store: QuestionStoreLike,
  soundUpdateParameters: {
    optionId: OptionId;
    questionId: QuestionId;
    soundIndex: number;
  },
): void => {
  const question = store.entityMap()[soundUpdateParameters.questionId];
  if (question === void 0) {
    return;
  }
  const option = question.options[soundUpdateParameters.optionId];
  if (option !== void 0) {
    const updatedOptions = {
      ...question.options,
      [soundUpdateParameters.optionId]: {
        ...option,
        soundIndex: soundUpdateParameters.soundIndex,
      },
    } as Question['options'];
    patchState(
      store,
      updateEntity<Question>({
        changes: { options: updatedOptions },
        id: soundUpdateParameters.questionId,
      }),
    );
  }
};

interface IQuestionMutations {
  addQuestions: (questions: Question[]) => void;
  answerQuestion: (questionId: QuestionId, date: ISODate) => void;
  replaceQuestions: (questions: Question[]) => void;
  selectAnswer: (questionId: QuestionId, selectedAnswer: VowelId) => void;
  updateOptionSoundIndex: (
    questionId: QuestionId,
    optionId: OptionId,
    soundIndex: number,
  ) => void;
  updateQuestionSoundIndex: (
    questionId: QuestionId,
    soundIndex: number,
  ) => void;
}

const createQuestionMutations = (
  store: QuestionStoreLike,
): IQuestionMutations => {
  const applyPatch = (updater: Parameters<typeof patchState>[1]): void => {
    patchState(store, updater);
  };

  return {
    addQuestions(questions: Question[]): void {
      applyPatch(addEntities(questions));
    },
    answerQuestion(questionId: QuestionId, date: ISODate): void {
      applyPatch(
        updateEntity<Question>({
          changes: { answered: true, answeredDate: date },
          id: questionId,
        }),
      );
    },
    replaceQuestions(questions: Question[]): void {
      applyPatch(setAllEntities(questions));
    },
    selectAnswer(questionId: QuestionId, selectedAnswer: VowelId): void {
      applyPatch(
        updateEntity<Question>({
          changes: { selectedAnswer },
          id: questionId,
        }),
      );
    },
    updateOptionSoundIndex(
      questionId: QuestionId,
      optionId: OptionId,
      soundIndex: number,
    ): void {
      performOptionSoundUpdate(store, { optionId, questionId, soundIndex });
    },
    updateQuestionSoundIndex(questionId: QuestionId, soundIndex: number): void {
      applyPatch(
        updateEntity<Question>({
          changes: { soundIndex },
          id: questionId,
        }),
      );
    },
  };
};

/**
 * Signal store for managing questions.
 */
export const QuestionsStore = signalStore(
  { providedIn: 'root' },
  withEntities<Question>(),
  withComputed(({ entities }) => ({
    sortedQuestions: computed(() =>
      [...entities()].toSorted((first, second) => first.index - second.index),
    ),
  })),
  withMethods(store => ({
    ...createQuestionMutations(store),
    ...createQuestionQueries(store.entities, store.entityMap),
  })),
);
