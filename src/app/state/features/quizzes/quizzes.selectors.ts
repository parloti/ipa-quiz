import type { Quiz, QuizId, VowelId } from '@app/models';
import type { MemoizedSelector } from '@ngrx/store';

import { createFeatureSelector, createSelector } from '@ngrx/store';

import type { QuizzesState } from './quizzes.reducer';

import { featureNames } from '../../common';
import { quizzesAdapter } from './quizzes.reducer';

// Get built-in selectors from the entity adapter
const { selectAll, selectEntities } = quizzesAdapter.getSelectors();

/**
 * Select the quizzes feature state.
 */
const selectQuizzesState = createFeatureSelector<QuizzesState>(
  featureNames.quizzes,
);

/**
 * Select all quizzes entities.
 */
const selectQuizzesEntities = createSelector(
  selectQuizzesState,
  selectEntities,
);

/**
 * Select all quizzes as an array (already sorted by adapter).
 */
const selectAllQuizzes = createSelector(selectQuizzesState, selectAll);

/**
 * Select a quiz by its ID.
 * @param quizId The quiz ID to select.
 * @returns A selector for the quiz.
 * @example
 * ```typescript
 * ```
 */
const selectQuizById = (
  quizId: QuizId,
): MemoizedSelector<object, Quiz | undefined> =>
  createSelector(selectQuizzesEntities, entities => entities[quizId]);

/**
 * Select the vowel IDs for a quiz by its ID.
 * @param quizId The quiz ID to select vowels for.
 * @returns A selector for the quiz's vowel IDs array.
 * @example
 * ```typescript
 * ```
 */
const selectQuizVowelIds = (
  quizId: QuizId | undefined,
): MemoizedSelector<object, undefined | VowelId[]> =>
  createSelector(selectQuizzesEntities, (entities): undefined | VowelId[] => {
    if (quizId === void 0) {
      return void 0;
    }

    return entities[quizId]?.vowels;
  });

/**
 * All quizzes selectors.
 */
const quizzesSelectors = {
  selectAllQuizzes,
  selectQuizById,
  selectQuizVowelIds,
  selectQuizzesEntities,
  selectQuizzesState,
} as const;

export {
  quizzesSelectors,
  selectAllQuizzes,
  selectQuizById,
  selectQuizVowelIds,
  selectQuizzesEntities,
  selectQuizzesState,
};
