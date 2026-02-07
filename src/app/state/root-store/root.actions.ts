import type { QuizId, State } from '@app/models';

import { createAction, props } from '@ngrx/store';

const SOURCE = '[Root]';

/**
 * Action to set the current quiz ID.
 */
const setCurrentQuizId = createAction(
  `${SOURCE} Set Current Quiz ID`,
  props<{ quizId: QuizId | undefined }>(),
);

/**
 * Action to restore the state from storage.
 */
const restoreState = createAction(
  `${SOURCE} Restore State`,
  props<{ restoring: State }>(),
);

/**
 * Action to go back.
 */
const goBack = createAction(`${SOURCE} Go Back`);

/**
 * All root actions.
 */
const rootActions = {
  goBack,
  restoreState,
  setCurrentQuizId,
} as const;

export { goBack, restoreState, rootActions, setCurrentQuizId };
