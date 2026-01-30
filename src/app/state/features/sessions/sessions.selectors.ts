import { createFeatureSelector, createSelector } from '@ngrx/store';

import type { QuizId } from '../../../models/quiz';
import type { SessionId } from '../../../models/session';
import type { SessionsState } from './sessions.reducer';

import { featureNames } from '../../common';
import { sessionsAdapter } from './sessions.reducer';

// Get built-in selectors from the entity adapter
const { selectAll, selectEntities } = sessionsAdapter.getSelectors();

/**
 * Select the sessions feature state.
 */
export const selectSessionsState = createFeatureSelector<SessionsState>(
  featureNames.sessions,
);

/**
 * Select all sessions entities.
 */
export const selectSessionsEntities = createSelector(
  selectSessionsState,
  selectEntities,
);

/**
 * Select all sessions as an array (already sorted by adapter).
 */
export const selectAllSessions = createSelector(selectSessionsState, selectAll);

/**
 * Select a session by its ID.
 * @param sessionId The session ID to select.
 * @returns A selector for the session.
 * @example
 * ```typescript
 * ```
 */
export const selectSessionById = (sessionId: SessionId) =>
  createSelector(selectSessionsEntities, entities => entities[sessionId]);

/**
 * Select sessions by quiz ID.
 * @param quizId The quiz ID to filter sessions by.
 * @returns A selector for the sessions belonging to the quiz.
 * @example
 * ```typescript
 * ```
 */
export const selectSessionsByQuizId = (quizId: QuizId) =>
  createSelector(selectAllSessions, sessions =>
    sessions.filter(session => session.quizId === quizId),
  );

/**
 * All sessions selectors.
 */
export const sessionsSelectors = {
  selectAllSessions,
  selectSessionById,
  selectSessionsByQuizId,
  selectSessionsEntities,
  selectSessionsState,
} as const;
