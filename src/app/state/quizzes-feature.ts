import { createFeature } from '@ngrx/store';
import { Quiz, QuizId } from '../models/quiz';
import { BaseState } from '../models/state';

/** The global state of the application. */
interface QuizState extends BaseState {
  /** The collection of quizzes available. */
  quizzes: Record<QuizId, Quiz>;
  /** The unique identifier of the currently opened quiz, if any. */
  currentQuizId: QuizId | undefined;
  /** The version of the state schema. */
  version: number;
}

const initialState: QuizState = {
  quizzes: {},
  currentQuizId: undefined,
  version: 1,
};

export const quizzesFeature = createFeature({
  name: 'quizzes',
  reducer: createReducer(
    initialState,
    on(BookListPageActions.search, (state, action) => ({
      ...state,
      query: action.query,
    }))
  ),
  extraSelectors: ({ selectQuery, selectBooks }) => ({
    selectFilteredBooks: createSelector(
      selectQuery,
      selectBooks,
      (query, books) =>
        books.filter((book) => book.title.includes(query))
    ),
  }),
});