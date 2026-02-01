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

import type { ISODate } from '../../../models/iso-date';
import type { OptionId } from '../../../models/option';
import type { Question, QuestionId } from '../../../models/question';
import type { SessionId } from '../../../models/session';
import type { VowelId } from '../../../models/vowel';

/**
 * Signal store for managing questions.
 */
export const QuestionsStore = signalStore(
  { providedIn: 'root' },
  withEntities<Question>(),
  withComputed(({ entities }) => ({
    /**
     * All questions sorted by index.
     */
    sortedQuestions: computed(() =>
      [...entities()].sort((a, b) => a.index - b.index),
    ),
  })),
  withMethods(store => ({
    /**
     * Add multiple questions to the store.
     * @param questions The questions to add.
     * @example
     * ```typescript
     * ```
     */
    addQuestions(questions: Question[]): void {
      patchState(store, addEntities(questions));
    },

    /**
     * Mark a question as answered.
     * @param questionId The question ID.
     * @param date The answer date.
     * @example
     * ```typescript
     * ```
     */
    answerQuestion(questionId: QuestionId, date: ISODate): void {
      patchState(
        store,
        updateEntity({
          changes: { answered: true, answeredDate: date },
          id: questionId,
        }),
      );
    },

    /**
     * Get a question by its ID.
     * @param questionId The question ID.
     * @example
     * ```typescript
     * ```
     */
    getById(questionId: QuestionId): Question | undefined {
      return store.entityMap()[questionId];
    },

    /**
     * Get questions for a specific session.
     * @param sessionId The session ID.
     * @example
     * ```typescript
     * ```
     */
    getBySessionId(sessionId: SessionId): Question[] {
      return store.entities().filter(q => q.sessionId === sessionId);
    },

    /**
     * Select an answer for a question.
     * @param questionId The question ID.
     * @param selectedAnswer The selected answer vowel ID.
     * @example
     * ```typescript
     * ```
     */
    selectAnswer(questionId: QuestionId, selectedAnswer: VowelId): void {
      patchState(
        store,
        updateEntity({
          changes: { selectedAnswer },
          id: questionId,
        }),
      );
    },

    /**
     * Update the sound index for an option.
     * @param questionId The question ID.
     * @param optionId The option ID.
     * @param soundIndex The new sound index.
     * @example
     * ```typescript
     * ```
     */
    updateOptionSoundIndex(
      questionId: QuestionId,
      optionId: OptionId,
      soundIndex: number,
    ): void {
      const question = store.entityMap()[questionId];
      if (question?.options[optionId]) {
        const updatedOptions = {
          ...question.options,
          [optionId]: { ...question.options[optionId], soundIndex },
        } as Question['options'];
        patchState(
          store,
          updateEntity({
            changes: { options: updatedOptions },
            id: questionId,
          }),
        );
      }
    },

    /**
     * Update the sound index for a question.
     * @param questionId The question ID.
     * @param soundIndex The new sound index.
     * @example
     * ```typescript
     * ```
     */
    updateQuestionSoundIndex(questionId: QuestionId, soundIndex: number): void {
      patchState(
        store,
        updateEntity({
          changes: { soundIndex },
          id: questionId,
        }),
      );
    },
  })),
);
