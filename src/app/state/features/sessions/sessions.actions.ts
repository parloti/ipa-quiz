import { createAction, props } from '@ngrx/store';

import type { Session, SessionId } from '../../../models/session';

import { featureNames } from '../../common';

const SOURCE = '[Sessions]';
const featureName = featureNames.sessions;

/**
 * Format an action type string.
 * @param source
 * @param feature
 * @param description
 * @example
 * ```typescript
 * ```
 */
function formatType(
  source: string,
  feature: string,
  description: string,
): string {
  return `${source} ${feature} - ${description}`;
}

/**
 * Action to add a new session.
 */
export const addSession = createAction(
  formatType(SOURCE, featureName, 'Add Session'),
  props<{
    /** The session to add */
    session: Session;
  }>(),
);

/**
 * Action to go to a new session.
 */
export const goToNewSession = createAction(
  formatType(SOURCE, featureName, 'Go To New Session'),
);

/**
 * Action to go to the previous question in a session.
 */
export const previousQuestion = createAction(
  formatType(SOURCE, featureName, 'Previous Question'),
  props<{ sessionId: SessionId }>(),
);

/**
 * Action to go to the next question in a session.
 */
export const nextQuestion = createAction(
  formatType(SOURCE, featureName, 'Next Question'),
  props<{ questionsLength: number; sessionId: SessionId }>(),
);

/**
 * All sessions feature actions.
 */
export const sessionsActions = {
  addSession,
  goToNewSession,
  nextQuestion,
  previousQuestion,
} as const;
