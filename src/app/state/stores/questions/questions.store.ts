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
  updateEntity,
  withEntities,
} from '@ngrx/signals/entities';

const createQuestionQueries = (
  entities: () => Question[],
  entityMap: () => Record<QuestionId, Question>,
) => ({
  getById(questionId: QuestionId): Question | undefined {
    return entityMap()[questionId];
  },
  getBySessionId(sessionId: SessionId): Question[] {
    return entities().filter(question => question.sessionId === sessionId);
  },
});

const createQuestionMutations = (store: {
  entityMap: () => Record<QuestionId, Question>;
}) => {
  const applyPatch = (updater: Parameters<typeof patchState>[1]): void => {
    patchState(store, updater);
  };

  return {
    addQuestions(questions: Question[]): void {
      applyPatch(addEntities(questions));
    },
    answerQuestion(questionId: QuestionId, date: ISODate): void {
      applyPatch(
        updateEntity({
          changes: { answered: true, answeredDate: date },
          id: questionId,
        }),
      );
    },
    selectAnswer(questionId: QuestionId, selectedAnswer: VowelId): void {
      applyPatch(
        updateEntity({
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
      const question = store.entityMap()[questionId];
      const option = question?.options[optionId];
      if (option !== void 0) {
        const updatedOptions = {
          ...question.options,
          [optionId]: { ...option, soundIndex },
        } as Question['options'];
        applyPatch(
          updateEntity({
            changes: { options: updatedOptions },
            id: questionId,
          }),
        );
      }
    },
    updateQuestionSoundIndex(questionId: QuestionId, soundIndex: number): void {
      applyPatch(
        updateEntity({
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
