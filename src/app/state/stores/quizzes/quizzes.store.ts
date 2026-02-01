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
  setEntities,
  updateEntity,
  withEntities,
} from '@ngrx/signals/entities';

import type { Quiz, QuizId } from '../../../models/quiz';
import type { SessionId } from '../../../models/session';
import type { VowelId } from '../../../models/vowel';

import { defaultQuizzes } from '../../../default-quizzes';

interface QuizzesStoreState {
  /** The unique identifier of the currently opened quiz, if any. */
  currentQuizId: QuizId | undefined;
}

const initialState: QuizzesStoreState = {
  currentQuizId: undefined,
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
      return id !== undefined ? entities().find(q => q.id === id) : undefined;
    }),

    /**
     * Vowel IDs for the current quiz.
     */
    currentQuizVowelIds: computed((): undefined | VowelId[] => {
      const id = currentQuizId();
      if (id === undefined) return undefined;
      const quiz = entities().find(q => q.id === id);
      return quiz?.vowels;
    }),

    /**
     * All quizzes sorted by creation date.
     */
    sortedQuizzes: computed(() =>
      [...entities()].sort((a, b) =>
        a.creationDate.localeCompare(b.creationDate),
      ),
    ),
  })),
  withMethods(store => {
    const router = inject(Router);

    return {
      /**
       * Add a quiz to the store.
       * @param quiz The quiz to add.
       * @example
       * ```typescript
       * ```
       */
      addQuiz(quiz: Quiz): void {
        patchState(store, addEntity(quiz));
      },

      /**
       * Get a quiz by its ID.
       * @param quizId The quiz ID.
       * @example
       * ```typescript
       * ```
       */
      getById(quizId: QuizId): Quiz | undefined {
        return store.entityMap()[quizId];
      },

      /**
       * Get the vowel IDs for a quiz by its ID.
       * @param quizId The quiz ID.
       * @example
       * ```typescript
       * ```
       */
      getVowelIds(quizId: QuizId | undefined): undefined | VowelId[] {
        if (quizId === undefined) return undefined;
        return store.entityMap()[quizId]?.vowels;
      },

      /**
       * Initialize the store with default quizzes.
       * @example
       * ```typescript
       * ```
       */
      initialize(): void {
        patchState(store, setEntities(Object.values(defaultQuizzes)));
      },

      /**
       * Navigate to a quiz.
       * @param quizId The quiz ID to open.
       * @example
       * ```typescript
       * ```
       */
      openQuiz(quizId: QuizId): void {
        patchState(store, { currentQuizId: quizId });
        void router.navigate(['/quiz-home', quizId]);
      },

      /**
       * Open a session within a quiz (updates currentSessionId on the quiz entity).
       * @param quizId The quiz ID.
       * @param sessionId The session ID to set as current.
       * @example
       * ```typescript
       * ```
       */
      openSession(quizId: QuizId, sessionId: SessionId): void {
        patchState(
          store,
          updateEntity({
            changes: { currentSessionId: sessionId },
            id: quizId,
          }),
        );
      },

      /**
       * Set the current quiz ID (from route or direct call).
       * @param quizId The quiz ID.
       * @example
       * ```typescript
       * ```
       */
      setCurrentQuizId(quizId: QuizId | undefined): void {
        patchState(store, { currentQuizId: quizId });
      },
    };
  }),
);
