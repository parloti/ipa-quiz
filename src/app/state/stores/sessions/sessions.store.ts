import { computed } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
} from '@ngrx/signals';
import { addEntity, updateEntity, withEntities } from '@ngrx/signals/entities';

import type { QuizId } from '../../../models/quiz';
import type { Session, SessionId } from '../../../models/session';

/**
 * Signal store for managing sessions.
 */
export const SessionsStore = signalStore(
  { providedIn: 'root' },
  withEntities<Session>(),
  withComputed(({ entities }) => ({
    /**
     * All sessions sorted by creation date.
     */
    sortedSessions: computed(() =>
      [...entities()].sort((a, b) =>
        a.creationDate.localeCompare(b.creationDate),
      ),
    ),
  })),
  withMethods(store => ({
    /**
     * Add a session to the store.
     * @param session The session to add.
     * @example
     * ```typescript
     * ```
     */
    addSession(session: Session): void {
      patchState(store, addEntity(session));
    },

    /**
     * Get a session by its ID.
     * @param sessionId The session ID.
     * @example
     * ```typescript
     * ```
     */
    getById(sessionId: SessionId): Session | undefined {
      return store.entityMap()[sessionId];
    },

    /**
     * Get sessions for a specific quiz.
     * @param quizId The quiz ID.
     * @example
     * ```typescript
     * ```
     */
    getByQuizId(quizId: QuizId): Session[] {
      return store.entities().filter(s => s.quizId === quizId);
    },

    /**
     * Go to the next question in a session.
     * @param sessionId The session ID.
     * @param questionsLength The total number of questions.
     * @example
     * ```typescript
     * ```
     */
    nextQuestion(sessionId: SessionId, questionsLength: number): void {
      const session = store.entityMap()[sessionId];
      if (session && session.currentQuestionIndex < questionsLength - 1) {
        patchState(
          store,
          updateEntity({
            changes: { currentQuestionIndex: session.currentQuestionIndex + 1 },
            id: sessionId,
          }),
        );
      }
    },

    /**
     * Go to the previous question in a session.
     * @param sessionId The session ID.
     * @example
     * ```typescript
     * ```
     */
    previousQuestion(sessionId: SessionId): void {
      const session = store.entityMap()[sessionId];
      if (session && session.currentQuestionIndex > 0) {
        patchState(
          store,
          updateEntity({
            changes: { currentQuestionIndex: session.currentQuestionIndex - 1 },
            id: sessionId,
          }),
        );
      }
    },

    /**
     * Update the current question index for a session.
     * @param sessionId The session ID.
     * @param index The new question index.
     * @example
     * ```typescript
     * ```
     */
    updateQuestionIndex(sessionId: SessionId, index: number): void {
      patchState(
        store,
        updateEntity({
          changes: { currentQuestionIndex: index },
          id: sessionId,
        }),
      );
    },
  })),
);
