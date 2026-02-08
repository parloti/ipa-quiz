import type { Signal } from '@angular/core';
import type { Question, Session, SessionId } from '@app/models';

import { computed } from '@angular/core';

import type {
  QuestionsStoreInstance,
  QuizzesStoreInstance,
  SessionsStoreInstance,
} from './app.store.types';

/**
 * Gets questions for a session from the questions store.
 * @param questionsStore The questions store instance.
 * @param sessionId Identifier of the session.
 * @returns Questions belonging to the session.
 */
export const getQuestionsForSession = (
  questionsStore: QuestionsStoreInstance,
  sessionId: SessionId,
): Question[] => questionsStore.getBySessionId(sessionId);

/**
 * Builds a signal with sessions for the current quiz.
 * @param quizzesStore The quizzes store instance.
 * @param sessionsStore The sessions store instance.
 * @returns Sorted sessions for the current quiz.
 */
export const createCurrentQuizSessions = (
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
 */
export const createCurrentQuizSessionsRecord = (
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
 * Resolves the current session for the active quiz.
 * @param quizzesStore The quizzes store instance.
 * @param sessionsStore The sessions store instance.
 * @param questionsStore The questions store instance.
 * @param currentQuizSessions Sessions for the current quiz.
 * @returns The current session, if any.
 */
export const createCurrentSession = (
  quizzesStore: QuizzesStoreInstance,
  sessionsStore: SessionsStoreInstance,
  questionsStore: QuestionsStoreInstance,
  currentQuizSessions: Signal<Session[]>,
): Signal<Session | void> =>
  computed(() => {
    const quiz = quizzesStore.currentQuiz();
    if (quiz === void 0) {
      return void 0;
    }

    if (quiz.currentSessionId !== void 0) {
      return sessionsStore.entityMap()[quiz.currentSessionId];
    }

    const sessions = currentQuizSessions();
    let notFinished: Session | void;
    for (const session of sessions) {
      const sessionQuestions = getQuestionsForSession(
        questionsStore,
        session.id,
      );
      const answeredQuestions = sessionQuestions.filter(
        question => question.answered,
      );
      if (answeredQuestions.length !== sessionQuestions.length) {
        notFinished = session;
        break;
      }
    }

    if (notFinished !== void 0) {
      return notFinished;
    }

    return sessions.at(-1);
  });

/**
 * Creates a signal with questions for the current session.
 * @param currentSession The current session signal.
 * @param questionsStore The questions store instance.
 * @returns A record of questions keyed by index.
 */
export const createCurrentSessionQuestions = (
  currentSession: Signal<Session | void>,
  questionsStore: QuestionsStoreInstance,
): Signal<Record<number, Question> | void> =>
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
 * @param currentQuestionIndex Index of the current question.
 * @returns The current question when available.
 */
export const createCurrentQuestion = (
  currentSessionQuestions: Signal<Record<number, Question> | void>,
  currentQuestionIndex: Signal<number | void>,
): Signal<Question | void> =>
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
 */
export const createQuestionsLength = (
  currentSessionQuestions: Signal<Record<number, Question> | void>,
): Signal<number | void> =>
  computed(() => {
    const questions = currentSessionQuestions();
    return questions !== void 0 ? Object.keys(questions).length : void 0;
  });

/**
 * Creates a signal indicating whether the session is finished.
 * @param currentSessionQuestions Questions for the current session.
 * @returns True when all questions are answered.
 */
export const createFinished = (
  currentSessionQuestions: Signal<Record<number, Question> | void>,
): Signal<boolean> =>
  computed(() => {
    const questions = currentSessionQuestions();
    if (questions === void 0) {
      return false;
    }

    return Object.values(questions).every(question => question.answered);
  });
