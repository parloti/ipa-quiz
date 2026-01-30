import { createFeatureSelector, createSelector } from '@ngrx/store';

import type { QuestionId } from '../../../models/question';
import type { SessionId } from '../../../models/session';
import type { QuestionsState } from './questions.reducer';

import { featureNames } from '../../common';
import { questionsAdapter } from './questions.reducer';

// Get built-in selectors from the entity adapter
const { selectAll, selectEntities } = questionsAdapter.getSelectors();

/**
 * Select the questions feature state.
 */
export const selectQuestionsState = createFeatureSelector<QuestionsState>(
  featureNames.questions,
);

/**
 * Select all questions entities.
 */
export const selectQuestionsEntities = createSelector(
  selectQuestionsState,
  selectEntities,
);

/**
 * Select all questions as an array.
 */
export const selectAllQuestions = createSelector(
  selectQuestionsState,
  selectAll,
);

/**
 * Select a question by its ID.
 * @param questionId The question ID to select.
 * @returns A selector for the question.
 * @example
 * ```typescript
 * ```
 */
export const selectQuestionById = (questionId: QuestionId) =>
  createSelector(selectQuestionsEntities, entities => entities[questionId]);

/**
 * Select questions by session ID.
 * @param sessionId The session ID to filter questions by.
 * @returns A selector for the questions belonging to the session.
 * @example
 * ```typescript
 * ```
 */
export const selectQuestionsBySessionId = (sessionId: SessionId) =>
  createSelector(selectAllQuestions, questions =>
    questions.filter(question => question.sessionId === sessionId),
  );

/**
 * All questions selectors.
 */
export const questionsSelectors = {
  selectAllQuestions,
  selectQuestionById,
  selectQuestionsBySessionId,
  selectQuestionsEntities,
  selectQuestionsState,
} as const;
