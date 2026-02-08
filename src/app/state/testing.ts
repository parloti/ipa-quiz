/**
 * @file Testing utilities for backward compatibility with old state structure.
 * @deprecated Use the new feature-based state structure instead.
 */

import type { QuestionsState, QuizzesState, SessionsState } from './features';

import {
  questionsActions,
  questionsReducer,
  quizzesActions,
  quizzesReducer,
  sessionsActions,
  sessionsReducer,
} from './features';

type CombinedAction =
  | ReturnType<(typeof questionsActions)[keyof typeof questionsActions]>
  | ReturnType<(typeof quizzesActions)[keyof typeof quizzesActions]>
  | ReturnType<(typeof sessionsActions)[keyof typeof sessionsActions]>;

interface CombinedState {
  questions: QuestionsState;
  quizzes: QuizzesState;
  sessions: SessionsState;
}

const reduceCombinedState = (
  state: CombinedState | undefined,
  action: CombinedAction,
): CombinedState => ({
  questions: questionsReducer(state?.questions, action),
  quizzes: quizzesReducer(state?.quizzes, action),
  sessions: sessionsReducer(state?.sessions, action),
});

/**
 * Combined actions object for backward compatibility with tests.
 */
const actions = {
  // Quiz actions
  ...quizzesActions,
  // Session actions
  ...sessionsActions,
  // Question actions
  ...questionsActions,
} as const;

/**
 * Combined quiz feature for backward compatibility with tests.
 */
const quizFeature = {
  /**
   * Combined reducer for all features.
   * Note: This returns a combined state object, not the old single-feature state.
   * @param state Current combined state value.
   * @param action Action to reduce.
   * @returns The combined state after applying the action.
   * @example
   * ```typescript
   * ```
   */
  reducer: (
    state: CombinedState | undefined,
    action: CombinedAction,
  ): CombinedState => reduceCombinedState(state, action),
};

export { actions, quizFeature };
