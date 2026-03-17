import type { QuizId } from '@app/models';

import { createReducer, on } from '@ngrx/store';

import type { RootState } from '../common';

import { updateState } from '../common';
import { APP_ROUTER_NAVIGATION } from '../router';
import { rootActions } from './root.actions';

const initialRootState: RootState = {
  currentQuizId: void 0,
  version: 1,
};

const rootReducer = createReducer(
  initialRootState,
  on(rootActions.setCurrentQuizId, (state, { quizId }) =>
    updateState(state, { currentQuizId: quizId }),
  ),
  on(APP_ROUTER_NAVIGATION, (state, { payload }) => {
    const {
      routerState: { url },
    } = payload;
    const idMatch = /quiz-\d+/u.exec(url);
    const id = (idMatch?.at(0) ?? void 0) as QuizId | undefined;
    return updateState(state, {
      currentQuizId: id ?? state.currentQuizId,
    });
  }),
);

export { initialRootState, rootReducer };
