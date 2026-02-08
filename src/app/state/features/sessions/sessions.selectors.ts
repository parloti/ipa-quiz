import type { QuizId, Session, SessionId } from '@app/models';
import type { MemoizedSelector } from '@ngrx/store';

import type { SessionsState } from './sessions.reducer';

import { createFeatureSelector, createSelector } from '@ngrx/store';

import { featureNames } from '../../common';
import { sessionsAdapter } from './sessions.reducer';

// Get built-in selectors from the entity adapter
const { selectAll, selectEntities } = sessionsAdapter.getSelectors();

const selectSessionsState = createFeatureSelector<SessionsState>(
  featureNames.sessions,
);

const selectSessionsEntities = createSelector(
  selectSessionsState,
  selectEntities,
);

const selectAllSessions = createSelector(selectSessionsState, selectAll);

const selectSessionById = (
  sessionId: SessionId,
): MemoizedSelector<object, Session | undefined> =>
  createSelector(selectSessionsEntities, entities => entities[sessionId]);

const selectSessionsByQuizId = (
  quizId: QuizId,
): MemoizedSelector<object, Session[]> =>
  createSelector(selectAllSessions, sessions =>
    sessions.filter(session => session.quizId === quizId),
  );

const sessionsSelectors = {
  selectAllSessions,
  selectSessionById,
  selectSessionsByQuizId,
  selectSessionsEntities,
  selectSessionsState,
} as const;

export {
  selectAllSessions,
  selectSessionById,
  selectSessionsByQuizId,
  selectSessionsEntities,
  selectSessionsState,
  sessionsSelectors,
};
