import { createReducer, on } from '@ngrx/store';

import type { QuizId } from '../../models/quiz';
import type { RootState } from '../common';

import { updateState } from '../common';
import { APP_ROUTER_NAVIGATION } from '../router';
import { rootActions } from './root.actions';

/**
 * The initial root state.
 */
export const initialRootState: RootState = {
  currentQuizId: undefined,
  version: 1,
};

/**
 * The root reducer.
 */
export const rootReducer = createReducer(
  initialRootState,
  on(rootActions.setCurrentQuizId, (state, { quizId }) =>
    updateState(state, { currentQuizId: quizId }),
  ),
  on(APP_ROUTER_NAVIGATION, (state, { payload }) => {
    const {
      routerState: { url },
    } = payload;
    const id = /quiz-\d+/.exec(url)?.at(0) as QuizId | undefined;
    return updateState(state, {
      currentQuizId: id ?? state.currentQuizId,
    });
  }),
);
