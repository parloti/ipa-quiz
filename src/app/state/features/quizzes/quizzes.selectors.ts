import { createFeatureSelector, createSelector } from '@ngrx/store';

import type { QuizId } from '../../../models/quiz';
import type { VowelId } from '../../../models/vowel';
import type { QuizzesState } from './quizzes.reducer';

import { featureNames } from '../../common';
import { quizzesAdapter } from './quizzes.reducer';

// Get built-in selectors from the entity adapter
const { selectAll, selectEntities } = quizzesAdapter.getSelectors();

/**
 * Select the quizzes feature state.
 */
export const selectQuizzesState = createFeatureSelector<QuizzesState>(
  featureNames.quizzes,
);

/**
 * Select all quizzes entities.
 */
export const selectQuizzesEntities = createSelector(
  selectQuizzesState,
  selectEntities,
);

/**
 * Select all quizzes as an array (already sorted by adapter).
 */
export const selectAllQuizzes = createSelector(selectQuizzesState, selectAll);

/**
 * Select a quiz by its ID.
 * @param quizId The quiz ID to select.
 * @returns A selector for the quiz.
 * @example
 * ```typescript
 * ```
 */
export const selectQuizById = (quizId: QuizId) =>
  createSelector(selectQuizzesEntities, entities => entities[quizId]);

/**
 * Select the vowel IDs for a quiz by its ID.
 * @param quizId The quiz ID to select vowels for.
 * @returns A selector for the quiz's vowel IDs array.
 * @example
 * ```typescript
 * ```
 */
export const selectQuizVowelIds = (quizId: QuizId | undefined) =>
  createSelector(selectQuizzesEntities, (entities): undefined | VowelId[] =>
    quizId ? entities[quizId]?.vowels : undefined,
  );

/**
 * All quizzes selectors.
 */
export const quizzesSelectors = {
  selectAllQuizzes,
  selectQuizById,
  selectQuizVowelIds,
  selectQuizzesEntities,
  selectQuizzesState,
} as const;
