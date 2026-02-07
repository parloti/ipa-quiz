import type { Session, SessionId } from '@app/models';

import { createAction, props } from '@ngrx/store';

import { featureNames } from '../../common';

const SOURCE = '[Sessions]';
const featureName = featureNames.sessions;

const formatType = (
  source: string,
  feature: string,
  description: string,
): string => `${source} ${feature} - ${description}`;

/**
 * Action to add a new session.
 */
const addSession = createAction(
  formatType(SOURCE, featureName, 'Add Session'),
  props<{
    session: Session;
  }>(),
);

/**
 * Action to go to a new session.
 */
const goToNewSession = createAction(
  formatType(SOURCE, featureName, 'Go To New Session'),
);

/**
 * Action to go to the previous question in a session.
 */
const previousQuestion = createAction(
  formatType(SOURCE, featureName, 'Previous Question'),
  props<{ sessionId: SessionId }>(),
);

/**
 * Action to go to the next question in a session.
 */
const nextQuestion = createAction(
  formatType(SOURCE, featureName, 'Next Question'),
  props<{ questionsLength: number; sessionId: SessionId }>(),
);

/**
 * All sessions feature actions.
 */
const sessionsActions = {
  addSession,
  goToNewSession,
  nextQuestion,
  previousQuestion,
} as const;

export {
  addSession,
  goToNewSession,
  nextQuestion,
  previousQuestion,
  sessionsActions,
};
