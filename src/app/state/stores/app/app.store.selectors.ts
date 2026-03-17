import type { Signal } from '@angular/core';
import type { Question, Session, SessionId } from '@app/models';

import { computed } from '@angular/core';

import type {
  QuestionsStoreInstance,
  QuizzesStoreInstance,
  SessionsStoreInstance,
} from './app.store.types';

interface ICurrentSessionOptions {
  currentQuizSessions: Signal<Session[]>;
  questionsStore: QuestionsStoreInstance;
  quizzesStore: QuizzesStoreInstance;
  sessionsStore: SessionsStoreInstance;
}

/**
 * Gets questions for a session from the questions store.
 * @param questionsStore The questions store instance.
 * @param sessionId Identifier of the session.
 * @returns Questions belonging to the session.
 * @example
 * ```typescript
 * ```
 */
const getQuestionsForSession = (
  questionsStore: QuestionsStoreInstance,
  sessionId: SessionId,
): Question[] => questionsStore.getBySessionId(sessionId);

/**
 * Builds a signal with sessions for the current quiz.
 * @param quizzesStore The quizzes store instance.
 * @param sessionsStore The sessions store instance.
 * @returns Sorted sessions for the current quiz.
 * @example
 * ```typescript
 * ```
 */
const createCurrentQuizSessions = (
  quizzesStore: QuizzesStoreInstance,
  sessionsStore: SessionsStoreInstance,
): Signal<Session[]> =>
  computed(() => {
    const quiz = quizzesStore.currentQuiz();
    if (quiz === void 0) {
      return [];
    }

    const quizSessions = sessionsStore
      .entities()
      .filter(session => session.quizId === quiz.id);

    return quizSessions.toSorted((first, second) =>
      first.creationDate.localeCompare(second.creationDate),
    );
  });

/**
 * Builds a record of sessions keyed by ID.
 * @param currentQuizSessions The current quiz sessions signal.
 * @returns A record of sessions.
 * @example
 * ```typescript
 * ```
 */
const createCurrentQuizSessionsRecord = (
  currentQuizSessions: Signal<Session[]>,
): Signal<Record<string, Session>> =>
  computed(() => {
    const record: Record<string, Session> = {};
    for (const session of currentQuizSessions()) {
      record[session.id] = session;
    }
    return record;
  });

/**
 * Finds the first session with unanswered questions.
 * @param questionsStore The questions store instance.
 * @param sessions The sessions to search through.
 * @returns The first session with remaining questions, if any.
 * @example
 * ```typescript
 * ```
 */
const findUnfinishedSession = (
  questionsStore: QuestionsStoreInstance,
  sessions: Session[],
): Session | undefined => {
  for (const session of sessions) {
    const sessionQuestions = getQuestionsForSession(questionsStore, session.id);
    const allAnswered = sessionQuestions.every(question => question.answered);
    if (!allAnswered) {
      return session;
    }
  }
  return void 0;
};

/**
 * Resolves the current session for the active quiz.
 * @param options The store instances and quiz sessions needed for resolution.
 * @returns The current session, if any.
 * @example
 * ```typescript
 * ```
 */
const createCurrentSession = (
  options: ICurrentSessionOptions,
): Signal<Session | undefined> =>
  computed(() => {
    const quiz = options.quizzesStore.currentQuiz();
    if (quiz === void 0) {
      return void 0;
    }

    if (quiz.currentSessionId !== void 0) {
      return options.sessionsStore.entityMap()[quiz.currentSessionId];
    }

    const sessions = options.currentQuizSessions();
    return (
      findUnfinishedSession(options.questionsStore, sessions) ?? sessions.at(-1)
    );
  });

/**
 * Creates a signal with questions for the current session.
 * @param currentSession The current session signal.
 * @param questionsStore The questions store instance.
 * @returns A record of questions keyed by index.
 * @example
 * ```typescript
 * ```
 */
const createCurrentSessionQuestions = (
  currentSession: Signal<Session | undefined>,
  questionsStore: QuestionsStoreInstance,
): Signal<Record<number, Question> | undefined> =>
  computed(() => {
    const session = currentSession();
    if (session === void 0) {
      return void 0;
    }

    const sessionQuestions = getQuestionsForSession(
      questionsStore,
      session.id,
    ).toSorted((first, second) => first.index - second.index);

    const record: Record<number, Question> = {};
    for (const question of sessionQuestions) {
      record[question.index] = question;
    }
    return record;
  });

/**
 * Creates a signal for the current question.
 * @param currentSessionQuestions Questions for the current session.
 * @param currentQuestionIndex Zero-based position within the session sequence.
 * @returns The current question when available.
 * @example
 * ```typescript
 * ```
 */
const createCurrentQuestion = (
  currentSessionQuestions: Signal<Record<number, Question> | undefined>,
  currentQuestionIndex: Signal<number | undefined>,
): Signal<Question | undefined> =>
  computed(() => {
    const questions = currentSessionQuestions();
    const index = currentQuestionIndex();
    if (questions === void 0 || index === void 0) {
      return void 0;
    }

    return questions[index];
  });

/**
 * Creates a signal with the number of questions in the session.
 * @param currentSessionQuestions Questions for the current session.
 * @returns The question count if available.
 * @example
 * ```typescript
 * ```
 */
const createQuestionsLength = (
  currentSessionQuestions: Signal<Record<number, Question> | undefined>,
): Signal<number | undefined> =>
  computed(() => {
    const questions = currentSessionQuestions();
    return questions === void 0 ? void 0 : Object.keys(questions).length;
  });

/**
 * Creates a signal indicating whether the session is finished.
 * @param currentSessionQuestions Questions for the current session.
 * @returns True when all questions are answered.
 * @example
 * ```typescript
 * ```
 */
const createFinished = (
  currentSessionQuestions: Signal<Record<number, Question> | undefined>,
): Signal<boolean> =>
  computed(() => {
    const questions = currentSessionQuestions();
    if (questions === void 0) {
      return false;
    }

    return Object.values(questions).every(question => question.answered);
  });

export {
  createCurrentQuestion,
  createCurrentQuizSessions,
  createCurrentQuizSessionsRecord,
  createCurrentSession,
  createCurrentSessionQuestions,
  createFinished,
  createQuestionsLength,
  getQuestionsForSession,
};
