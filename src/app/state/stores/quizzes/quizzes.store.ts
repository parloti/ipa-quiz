import type { Quiz, QuizId, SessionId, VowelId } from '@app/models';

import { computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import {
  addEntity,
  setAllEntities,
  setEntities,
  updateEntity,
  withEntities,
} from '@ngrx/signals/entities';

import { defaultQuizzes } from '../../../default-quizzes';

interface QuizzesStoreState {
  /** The unique identifier of the currently opened quiz, if any. */
  currentQuizId: QuizId | undefined;
}

const initialState: QuizzesStoreState = {
  currentQuizId: void 0,
};

/**
 * Signal store for managing quizzes.
 */
export const QuizzesStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withEntities<Quiz>(),
  withComputed(({ currentQuizId, entities }) => ({
    /**
     * The currently active quiz (derived from currentQuizId).
     */
    currentQuiz: computed(() => {
      const id = currentQuizId();
      if (id === void 0) {
        return void 0;
      }

      return entities().find(quiz => quiz.id === id);
    }),

    /**
     * Vowel IDs for the current quiz.
     */
    currentQuizVowelIds: computed((): undefined | VowelId[] => {
      const id = currentQuizId();
      if (id === void 0) {
        return void 0;
      }
      const quiz = entities().find(quizItem => quizItem.id === id);
      return quiz?.vowels;
    }),

    /**
     * All quizzes sorted by creation date.
     */
    sortedQuizzes: computed(() =>
      [...entities()].toSorted((first, second) =>
        first.creationDate.localeCompare(second.creationDate),
      ),
    ),
  })),
  withMethods(store => {
    const router = inject(Router);

    return {
      addQuiz(quiz: Quiz): void {
        patchState(store, addEntity(quiz));
      },
      getById(quizId: QuizId): Quiz | undefined {
        return store.entityMap()[quizId];
      },
      getVowelIds(quizId: QuizId | undefined): undefined | VowelId[] {
        if (quizId === void 0) {
          return void 0;
        }
        return store.entityMap()[quizId]?.vowels;
      },
      initialize(): void {
        patchState(store, setEntities(Object.values(defaultQuizzes)));
      },
      openQuiz(quizId: QuizId): void {
        patchState(store, { currentQuizId: quizId });
        void router.navigate(['/quiz-home', quizId]);
      },
      openSession(quizId: QuizId, sessionId: SessionId): void {
        patchState(
          store,
          updateEntity({
            changes: { currentSessionId: sessionId },
            id: quizId,
          }),
        );
      },
      replaceQuizzes(quizzes: Quiz[]): void {
        patchState(store, setAllEntities(quizzes));
      },

      setCurrentQuizId(quizId: QuizId | undefined): void {
        patchState(store, { currentQuizId: quizId });
      },
    };
  }),
);
