import type { Question, QuestionId, SessionId } from '@app/models';
import type { MemoizedSelector } from '@ngrx/store';

import type { QuestionsState } from './questions.reducer';

import { createFeatureSelector, createSelector } from '@ngrx/store';

import { featureNames } from '../../common';
import { questionsAdapter } from './questions.reducer';

// Get built-in selectors from the entity adapter
const { selectAll, selectEntities } = questionsAdapter.getSelectors();

const selectQuestionsState = createFeatureSelector<QuestionsState>(
  featureNames.questions,
);

const selectQuestionsEntities = createSelector(
  selectQuestionsState,
  selectEntities,
);

const selectAllQuestions = createSelector(selectQuestionsState, selectAll);

const selectQuestionById = (
  questionId: QuestionId,
): MemoizedSelector<object, Question | undefined> =>
  createSelector(selectQuestionsEntities, entities => entities[questionId]);

const selectQuestionsBySessionId = (
  sessionId: SessionId,
): MemoizedSelector<object, Question[]> =>
  createSelector(selectAllQuestions, questions =>
    questions.filter(question => question.sessionId === sessionId),
  );

const questionsSelectors = {
  selectAllQuestions,
  selectQuestionById,
  selectQuestionsBySessionId,
  selectQuestionsEntities,
  selectQuestionsState,
} as const;

export {
  questionsSelectors,
  selectAllQuestions,
  selectQuestionById,
  selectQuestionsBySessionId,
  selectQuestionsEntities,
  selectQuestionsState,
};
