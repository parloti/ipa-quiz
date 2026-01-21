import { createFeatureSelector, createSelector } from '@ngrx/store';
import { QuizId } from '../models/quiz';
import { State } from '../models/state';

const selectRoot = createFeatureSelector<State>('root');

export const selectors = {
  selectRoot,
  selectQuizzes: createSelector(selectRoot, state => state.quizzes),
  selectOpenedQuiz: createSelector(selectRoot, state => state.currentQuizId),
  selectQuizById: (state: State, props: { id: QuizId }) =>
    state.quizzes[props.id],
  selectQuizStatistics: (state: State, props: { id: QuizId }) =>
    state.quizzes[props.id]?.statistics,
};
