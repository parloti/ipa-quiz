import type { Signal } from '@angular/core';
import type { Question, State } from '@app/models';

import { computed } from '@angular/core';

import {
  createCurrentQuestion,
  createCurrentQuizSessions,
  createCurrentQuizSessionsRecord,
  createCurrentSession,
  createCurrentSessionQuestions,
  createFinished,
  createQuestionsLength,
} from './app.store.selectors';
import {
  createAllAnsweredQuestions,
  createMovingAverages,
  createStatsBySession,
  createTotalStats,
} from './app.store.stats';
import type {
  QuestionsStoreInstance,
  QuizzesStoreInstance,
  SessionsStoreInstance,
} from './app.store.types';

/**
 * Creates the application state signal used for persistence.
 * @param quizzesStore The quizzes store instance.
 * @param sessionsStore The sessions store instance.
 * @param questionsStore The questions store instance.
 * @param version The current state version.
 * @returns The serialized state signal.
 */
export const createAppState = (
  quizzesStore: QuizzesStoreInstance,
  sessionsStore: SessionsStoreInstance,
  questionsStore: QuestionsStoreInstance,
  version: number,
): Signal<State> =>
  computed(() => ({
    currentQuizId: quizzesStore.currentQuizId(),
    questions: questionsStore.entityMap(),
    quizzes: quizzesStore.entityMap(),
    sessions: sessionsStore.entityMap(),
    version,
  }));

/**
 * Creates all computed signals for the app store.
 * @param quizzesStore The quizzes store instance.
 * @param sessionsStore The sessions store instance.
 * @param questionsStore The questions store instance.
 * @param version The current state version.
 * @returns The computed state bundle.
 */
export const createComputedState = (
  quizzesStore: QuizzesStoreInstance,
  sessionsStore: SessionsStoreInstance,
  questionsStore: QuestionsStoreInstance,
  version: number,
): {
  allAnsweredQuestions: ReturnType<typeof createAllAnsweredQuestions>;
  appState: ReturnType<typeof createAppState>;
  currentQuestion: ReturnType<typeof createCurrentQuestion>;
  currentQuestionAnswered: Signal<boolean | void>;
  currentQuestionIndex: Signal<number | void>;
  currentQuestionSelectedAnswer: Signal<Question['selectedAnswer'] | void>;
  currentQuizSessions: ReturnType<typeof createCurrentQuizSessions>;
  currentQuizSessionsRecord: ReturnType<typeof createCurrentQuizSessionsRecord>;
  currentSession: ReturnType<typeof createCurrentSession>;
  currentSessionQuestions: ReturnType<typeof createCurrentSessionQuestions>;
  finished: ReturnType<typeof createFinished>;
  movingAverages: ReturnType<typeof createMovingAverages>;
  questionsLength: ReturnType<typeof createQuestionsLength>;
  statsBySession: ReturnType<typeof createStatsBySession>;
  totalStats: ReturnType<typeof createTotalStats>;
} => {
  const currentQuizSessions = createCurrentQuizSessions(
    quizzesStore,
    sessionsStore,
  );
  const currentSession = createCurrentSession(
    quizzesStore,
    sessionsStore,
    questionsStore,
    currentQuizSessions,
  );
  const currentSessionQuestions = createCurrentSessionQuestions(
    currentSession,
    questionsStore,
  );
  const currentQuestionIndex = computed(
    () => currentSession()?.currentQuestionIndex,
  );
  const currentQuestion = createCurrentQuestion(
    currentSessionQuestions,
    currentQuestionIndex,
  );

  return {
    allAnsweredQuestions: createAllAnsweredQuestions(
      currentQuizSessions,
      questionsStore,
    ),
    appState: createAppState(
      quizzesStore,
      sessionsStore,
      questionsStore,
      version,
    ),
    currentQuestion,
    currentQuestionAnswered: computed(() => currentQuestion()?.answered),
    currentQuestionIndex,
    currentQuestionSelectedAnswer: computed(
      () => currentQuestion()?.selectedAnswer,
    ),
    currentQuizSessions,
    currentQuizSessionsRecord:
      createCurrentQuizSessionsRecord(currentQuizSessions),
    currentSession,
    currentSessionQuestions,
    finished: createFinished(currentSessionQuestions),
    movingAverages: createMovingAverages(currentQuizSessions, questionsStore),
    questionsLength: createQuestionsLength(currentSessionQuestions),
    statsBySession: createStatsBySession(currentQuizSessions, questionsStore),
    totalStats: createTotalStats(currentQuizSessions, questionsStore),
  };
};
