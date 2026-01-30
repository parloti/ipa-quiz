import type { EntityAdapter, EntityState } from '@ngrx/entity';

import { createEntityAdapter } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import { immerOn } from 'ngrx-immer/store';

import type { Session } from '../../../models/session';

import { sessionsActions } from './sessions.actions';

/**
 * Entity adapter for sessions.
 */
export const sessionsAdapter: EntityAdapter<Session> =
  createEntityAdapter<Session>({
    selectId: session => session.id,
    sortComparer: (session1, session2) =>
      session1.creationDate.localeCompare(session2.creationDate),
  });

/**
 * The state for the sessions feature.
 */
export type SessionsState = EntityState<Session>;

/**
 * The initial state for the sessions feature.
 */
export const initialSessionsState: SessionsState =
  sessionsAdapter.getInitialState();

/**
 * The reducer for the sessions feature.
 */
export const sessionsReducer = createReducer(
  initialSessionsState,
  on(sessionsActions.addSession, (state, { session }) =>
    sessionsAdapter.addOne(session, state),
  ),
  immerOn(sessionsActions.previousQuestion, (state, { sessionId }) => {
    const session = state.entities[sessionId];
    if (session && session.currentQuestionIndex > 0) {
      session.currentQuestionIndex--;
    }
    return state;
  }),
  immerOn(
    sessionsActions.nextQuestion,
    (state, { questionsLength, sessionId }) => {
      const session = state.entities[sessionId];
      if (session && session.currentQuestionIndex < questionsLength - 1) {
        session.currentQuestionIndex++;
      }
      return state;
    },
  ),
);
