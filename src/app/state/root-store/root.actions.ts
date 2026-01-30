import { createAction, props } from '@ngrx/store';

import type { QuizId } from '../../models/quiz';
import type { State } from '../../models/state';

const SOURCE = '[Root]';

/**
 * Action to set the current quiz ID.
 */
export const setCurrentQuizId = createAction(
  `${SOURCE} Set Current Quiz ID`,
  props<{ quizId: QuizId | undefined }>(),
);

/**
 * Action to restore the state from storage.
 */
export const restoreState = createAction(
  `${SOURCE} Restore State`,
  props<{ restoring: State }>(),
);

/**
 * Action to go back.
 */
export const goBack = createAction(`${SOURCE} Go Back`);

/**
 * All root actions.
 */
export const rootActions = {
  goBack,
  restoreState,
  setCurrentQuizId,
} as const;
