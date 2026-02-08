import type { Quiz, QuizId, SessionId } from '@app/models';

import { createAction, props } from '@ngrx/store';

import { featureNames } from '../../common';
import { formatType } from '../../factory';

const SOURCE = '[Quizzes]';
const featureName = featureNames.quizzes;

/**
 * Action to add a new quiz.
 */
const addQuiz = createAction(
  formatType(SOURCE, featureName, 'Add Quiz'),
  props<{
    quiz: Quiz;
  }>(),
);

/**
 * Action to open a quiz.
 */
const openQuiz = createAction(
  formatType(SOURCE, featureName, 'Open Quiz'),
  props<{ quizId: QuizId }>(),
);

/**
 * Action to create a new session for a quiz.
 */
const createQuizSession = createAction(
  formatType(SOURCE, featureName, 'Create Session'),
  props<{ quiz: Quiz }>(),
);

/**
 * Action to open a session within a quiz.
 */
const openSession = createAction(
  formatType(SOURCE, featureName, 'Open Session'),
  props<{ quizId: QuizId; sessionId: SessionId }>(),
);

/**
 * Action dispatched when practice mode is opened.
 */
const practiceOpened = createAction(
  formatType(SOURCE, featureName, 'Practice Opened'),
  props<{ quizId: QuizId }>(),
);

/**
 * All quizzes feature actions.
 */
const quizzesActions = {
  addQuiz,
  createQuizSession,
  openQuiz,
  openSession,
  practiceOpened,
} as const;

export {
  addQuiz,
  createQuizSession,
  openQuiz,
  openSession,
  practiceOpened,
  quizzesActions,
};
