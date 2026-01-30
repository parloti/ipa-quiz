/**
 * @file Testing utilities for backward compatibility with old state structure.
 * @deprecated Use the new feature-based state structure instead.
 */

import type { QuestionsState } from './features/questions';
import type { QuizzesState } from './features/quizzes';
import type { SessionsState } from './features/sessions';

import { questionsActions, questionsReducer } from './features/questions';
import { quizzesActions, quizzesReducer } from './features/quizzes';
import { sessionsActions, sessionsReducer } from './features/sessions';

/**
 * @deprecated Use individual feature actions instead (quizzesActions, sessionsActions, questionsActions).
 *
 * Combined actions object for backward compatibility with tests.
 */
export const actions = {
  // Quiz actions
  ...quizzesActions,
  // Session actions
  ...sessionsActions,
  // Question actions
  ...questionsActions,
} as const;

/**
 * @deprecated Use individual feature reducers instead.
 *
 * Combined quiz feature for backward compatibility with tests.
 */
export const quizFeature = {
  /**
   * Combined reducer for all features.
   * Note: This returns a combined state object, not the old single-feature state.
   * @param state
   * @param action
   * @example
   * ```typescript
   * ```
   */
  reducer: (
    state:
      | undefined
      | {
          questions: QuestionsState;
          quizzes: QuizzesState;
          sessions: SessionsState;
        },
    action:
      | ReturnType<(typeof questionsActions)[keyof typeof questionsActions]>
      | ReturnType<(typeof quizzesActions)[keyof typeof quizzesActions]>
      | ReturnType<(typeof sessionsActions)[keyof typeof sessionsActions]>,
  ) => ({
    questions: questionsReducer(state?.questions, action),
    quizzes: quizzesReducer(state?.quizzes, action),
    sessions: sessionsReducer(state?.sessions, action),
  }),
};
