import type { Session } from '@app/models';
import type { EntityAdapter, EntityState } from '@ngrx/entity';

import { createEntityAdapter } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import { immerOn } from 'ngrx-immer/store';

import { sessionsActions } from './sessions.actions';

/**
 * Entity adapter for sessions.
 */
const sessionsAdapter: EntityAdapter<Session> = createEntityAdapter<Session>({
  selectId: session => session.id,
  sortComparer: (session1, session2) =>
    session1.creationDate.localeCompare(session2.creationDate),
});

/**
 * The state for the sessions feature.
 */
type SessionsState = EntityState<Session>;

/**
 * The initial state for the sessions feature.
 */
const initialSessionsState: SessionsState = sessionsAdapter.getInitialState();

/**
 * The reducer for the sessions feature.
 */
const sessionsReducer = createReducer(
  initialSessionsState,
  on(sessionsActions.addSession, (state, { session }) =>
    sessionsAdapter.addOne(session, state),
  ),
  immerOn(sessionsActions.previousQuestion, (state, { sessionId }) => {
    const session = state.entities[sessionId];
    if (session !== void 0 && session.currentQuestionIndex > 0) {
      session.currentQuestionIndex -= 1;
    }
    return state;
  }),
  immerOn(
    sessionsActions.nextQuestion,
    (state, { questionsLength, sessionId }) => {
      const session = state.entities[sessionId];
      if (
        session !== void 0 &&
        session.currentQuestionIndex < questionsLength - 1
      ) {
        session.currentQuestionIndex += 1;
      }
      return state;
    },
  ),
);

export {
  initialSessionsState,
  sessionsAdapter,
  sessionsReducer,
  type SessionsState,
};
