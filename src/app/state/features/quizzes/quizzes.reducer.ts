import type { Quiz } from '@app/models';
import type { EntityAdapter, EntityState } from '@ngrx/entity';

import { createReducer, on } from '@ngrx/store';
import { immerOn } from 'ngrx-immer/store';

import { defaultQuizzes } from '../../../default-quizzes';
import { createStandardEntityAdapter } from '../../utils';
import { quizzesActions } from './quizzes.actions';

const quizzesAdapter: EntityAdapter<Quiz> = createStandardEntityAdapter<Quiz>({
  sortComparer: (quiz1, quiz2) =>
    quiz1.creationDate.localeCompare(quiz2.creationDate),
});

/**
 * The state for the quizzes feature.
 */
type QuizzesState = EntityState<Quiz>;

/**
 * The initial state for the quizzes feature.
 */
const initialQuizzesState: QuizzesState = quizzesAdapter.addMany(
  Object.values(defaultQuizzes),
  quizzesAdapter.getInitialState(),
);

/**
 * The reducer for the quizzes feature.
 */
const quizzesReducer = createReducer(
  initialQuizzesState,
  on(quizzesActions.addQuiz, (state, { quiz }) =>
    quizzesAdapter.setOne(quiz, state),
  ),
  immerOn(quizzesActions.openSession, (state, { quizId, sessionId }) => {
    const quiz = state.entities[quizId];
    if (quiz !== void 0) {
      quiz.currentSessionId = sessionId;
    }
    return state;
  }),
);

export {
  initialQuizzesState,
  quizzesAdapter,
  quizzesReducer,
  type QuizzesState,
};
