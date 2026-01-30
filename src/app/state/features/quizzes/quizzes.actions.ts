import { createAction, props } from '@ngrx/store';

import type { Quiz, QuizId } from '../../../models/quiz';
import type { SessionId } from '../../../models/session';

import { featureNames } from '../../common';
import { formatType } from '../../factory/creators/format-type';

const SOURCE = '[Quizzes]';
const featureName = featureNames.quizzes;

/**
 * Action to add a new quiz.
 */
export const addQuiz = createAction(
  formatType(SOURCE, featureName, 'Add Quiz'),
  props<{
    /** The quiz to add */
    quiz: Quiz;
  }>(),
);

/**
 * Action to open a quiz.
 */
export const openQuiz = createAction(
  formatType(SOURCE, featureName, 'Open Quiz'),
  props<{ quizId: QuizId }>(),
);

/**
 * Action to create a new session for a quiz.
 */
export const createQuizSession = createAction(
  formatType(SOURCE, featureName, 'Create Session'),
  props<{ quiz: Quiz }>(),
);

/**
 * Action to open a session within a quiz.
 */
export const openSession = createAction(
  formatType(SOURCE, featureName, 'Open Session'),
  props<{ quizId: QuizId; sessionId: SessionId }>(),
);

/**
 * Action dispatched when practice mode is opened.
 */
export const practiceOpened = createAction(
  formatType(SOURCE, featureName, 'Practice Opened'),
  props<{ quizId: QuizId }>(),
);

/**
 * All quizzes feature actions.
 */
export const quizzesActions = {
  addQuiz,
  createQuizSession,
  openQuiz,
  openSession,
  practiceOpened,
} as const;
