import type { Signal } from '@angular/core';
import type { Question, State } from '@app/models';

import { computed } from '@angular/core';

import type {
  QuestionsStoreInstance,
  QuizzesStoreInstance,
  SessionsStoreInstance,
} from './app.store.types';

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

interface IComputedState {
  [key: string]: Signal<unknown>;
  [key: symbol]: Signal<unknown>;
  allAnsweredQuestions: ReturnType<typeof createAllAnsweredQuestions>;
  appState: ReturnType<typeof createAppState>;
  currentQuestion: ReturnType<typeof createCurrentQuestion>;
  currentQuestionAnswered: Signal<boolean | undefined>;
  currentQuestionIndex: Signal<number | undefined>;
  currentQuestionSelectedAnswer: Signal<Question['selectedAnswer'] | undefined>;
  currentQuizSessions: ReturnType<typeof createCurrentQuizSessions>;
  currentQuizSessionsRecord: ReturnType<typeof createCurrentQuizSessionsRecord>;
  currentSession: ReturnType<typeof createCurrentSession>;
  currentSessionQuestions: ReturnType<typeof createCurrentSessionQuestions>;
  finished: ReturnType<typeof createFinished>;
  movingAverages: ReturnType<typeof createMovingAverages>;
  questionsLength: ReturnType<typeof createQuestionsLength>;
  statsBySession: ReturnType<typeof createStatsBySession>;
  totalStats: ReturnType<typeof createTotalStats>;
}

interface IStoreOptions {
  questionsStore: QuestionsStoreInstance;
  quizzesStore: QuizzesStoreInstance;
  sessionsStore: SessionsStoreInstance;
  version: number;
}

/**
 * Creates the application state signal used for persistence.
 * @param options The store instances and version for state construction.
 * @returns The serialized state signal.
 * @example
 * ```typescript
 * ```
 */
const createAppState = (options: IStoreOptions): Signal<State> =>
  computed(() => ({
    currentQuizId: options.quizzesStore.currentQuizId(),
    questions: options.questionsStore.entityMap(),
    quizzes: options.quizzesStore.entityMap(),
    sessions: options.sessionsStore.entityMap(),
    version: options.version,
  }));

/**
 * Creates core session and question signals.
 * @param stores The store instances for signal creation.
 * @returns The core signal bundle.
 * @example
 * ```typescript
 * ```
 */
const createCoreSignals = (
  stores: Omit<IStoreOptions, 'version'>,
): {
  currentQuestion: ReturnType<typeof createCurrentQuestion>;
  currentQuestionIndex: Signal<number | undefined>;
  currentQuizSessions: ReturnType<typeof createCurrentQuizSessions>;
  currentSession: ReturnType<typeof createCurrentSession>;
  currentSessionQuestions: ReturnType<typeof createCurrentSessionQuestions>;
} => {
  const currentQuizSessions = createCurrentQuizSessions(
    stores.quizzesStore,
    stores.sessionsStore,
  );
  const currentSession = createCurrentSession({
    ...stores,
    currentQuizSessions,
  });
  const currentSessionQuestions = createCurrentSessionQuestions(
    currentSession,
    stores.questionsStore,
  );
  const currentQuestionIndex = computed(
    () => currentSession()?.currentQuestionIndex,
  );
  const currentQuestion = createCurrentQuestion(
    currentSessionQuestions,
    currentQuestionIndex,
  );

  return {
    currentQuestion,
    currentQuestionIndex,
    currentQuizSessions,
    currentSession,
    currentSessionQuestions,
  };
};

/**
 * Creates all computed signals for the app store.
 * @param options The store instances and version for computed state.
 * @returns The computed state bundle.
 * @example
 * ```typescript
 * ```
 */
const createComputedState = (options: IStoreOptions): IComputedState => {
  const { questionsStore, quizzesStore, sessionsStore } = options;
  const core = createCoreSignals({
    questionsStore,
    quizzesStore,
    sessionsStore,
  });

  return {
    ...core,
    allAnsweredQuestions: createAllAnsweredQuestions(
      core.currentQuizSessions,
      questionsStore,
    ),
    appState: createAppState(options),
    currentQuestionAnswered: computed(() => core.currentQuestion()?.answered),
    currentQuestionSelectedAnswer: computed(
      () => core.currentQuestion()?.selectedAnswer,
    ),
    currentQuizSessionsRecord: createCurrentQuizSessionsRecord(
      core.currentQuizSessions,
    ),
    finished: createFinished(core.currentSessionQuestions),
    movingAverages: createMovingAverages(
      core.currentQuizSessions,
      questionsStore,
    ),
    questionsLength: createQuestionsLength(core.currentSessionQuestions),
    statsBySession: createStatsBySession(
      core.currentQuizSessions,
      questionsStore,
    ),
    totalStats: createTotalStats(core.currentQuizSessions, questionsStore),
  };
};

export { createAppState, createComputedState };
