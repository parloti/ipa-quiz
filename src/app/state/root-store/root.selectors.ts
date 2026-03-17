/*
 * Root selectors that combine data from multiple feature states.
 * This file is intentionally above the max-lines limit because it serves as
 * the central location for cross-cutting selectors and computed state.
 */
/* eslint-disable max-lines -- central selector hub */
import type {
  IMovingAverage,
  IStatistics,
  Question,
  Quiz,
  Session,
  SessionId,
  State,
  VowelId,
} from '@app/models';
import type { Dictionary } from '@ngrx/entity';

import { createFeatureSelector, createSelector } from '@ngrx/store';

import type { RootState } from '../common';

import { vowels } from '../../vowels';
/* eslint-disable import-x/no-internal-modules -- avoid cycle through features barrel that re-exports facades */
import { questionsSelectors } from '../features/questions/questions.selectors';
import { quizzesSelectors } from '../features/quizzes/quizzes.selectors';
import { sessionsSelectors } from '../features/sessions/sessions.selectors';
/* eslint-enable import-x/no-internal-modules -- re-enable after selector imports */

const selectRootState = createFeatureSelector<RootState>('root');

const selectCurrentQuizId = createSelector(
  selectRootState,
  state => state.currentQuizId,
);

const selectCurrentQuiz = createSelector(
  quizzesSelectors.selectQuizzesEntities,
  selectCurrentQuizId,
  (quizzes: Dictionary<Quiz>, quizId) =>
    quizId === void 0 ? void 0 : quizzes[quizId],
);

const selectCurrentQuizVowelIds = createSelector(
  selectCurrentQuiz,
  quiz => quiz?.vowels,
);

const getQuizSessions = (
  quiz: Quiz,
  sessions: Dictionary<Session>,
): Session[] => {
  const quizSessions: Session[] = [];
  for (const session of Object.values(sessions)) {
    if (session !== void 0 && session.quizId === quiz.id) {
      quizSessions.push(session);
    }
  }
  return quizSessions;
};

const hasUnansweredQuestions = (
  session: Session,
  questions: Dictionary<Question>,
): boolean => {
  for (const question of Object.values(questions)) {
    if (
      question !== void 0 &&
      question.sessionId === session.id &&
      !question.answered
    ) {
      return true;
    }
  }

  return false;
};

const findNotFinishedSession = (
  sessions: Session[],
  questions: Dictionary<Question>,
): Session | undefined => {
  for (const session of sessions) {
    if (hasUnansweredQuestions(session, questions)) {
      return session;
    }
  }

  return void 0;
};

const resolveCurrentSession = (
  quiz: Quiz | undefined,
  sessions: Dictionary<Session>,
  questions: Dictionary<Question>,
): Session | undefined => {
  if (quiz === void 0) {
    return void 0;
  }

  if (quiz.currentSessionId !== void 0) {
    return sessions[quiz.currentSessionId];
  }

  const quizSessions = getQuizSessions(quiz, sessions);
  const notFinished = findNotFinishedSession(quizSessions, questions);
  if (notFinished !== void 0) {
    return notFinished;
  }

  return quizSessions.at(-1);
};

const selectCurrentQuizSessions = createSelector(
  selectCurrentQuiz,
  sessionsSelectors.selectSessionsEntities,
  (quiz, sessions): Session[] => {
    if (quiz === void 0) {
      return [];
    }

    return getQuizSessions(quiz, sessions).toSorted((session1, session2) =>
      session1.creationDate.localeCompare(session2.creationDate),
    );
  },
);

const selectCurrentQuizSessionsRecord = createSelector(
  selectCurrentQuizSessions,
  sessions => {
    const record: Record<string, Session> = {};
    for (const session of sessions) {
      record[session.id] = session;
    }
    return record;
  },
);

/**
 * Gets questions for a session from the questions entity map.
 * @param sessionId The session identifier to match.
 * @param questions The questions entity map.
 * @returns The questions belonging to the session.
 * @example
 * ```typescript
 * ```
 */
function getQuestionsForSession(
  sessionId: SessionId,
  questions: Dictionary<Question>,
): Question[] {
  const sessionQuestions: Question[] = [];
  for (const question of Object.values(questions)) {
    if (question !== void 0 && question.sessionId === sessionId) {
      sessionQuestions.push(question);
    }
  }
  return sessionQuestions;
}

const selectCurrentSession = createSelector(
  selectCurrentQuiz,
  sessionsSelectors.selectSessionsEntities,
  questionsSelectors.selectQuestionsEntities,
  (quiz, sessions, questions): Session | undefined =>
    resolveCurrentSession(quiz, sessions, questions),
);

const selectCurrentQuestionIndex = createSelector(
  selectCurrentSession,
  session => session?.currentQuestionIndex,
);

const selectCurrentSessionQuestions = createSelector(
  selectCurrentSession,
  questionsSelectors.selectQuestionsEntities,
  (session, questions): Record<number, Question> | undefined => {
    if (session === void 0) {
      return void 0;
    }

    const sessionQuestions = getQuestionsForSession(
      session.id,
      questions,
    ).toSorted((question1, question2) => question1.index - question2.index);

    const record: Record<number, Question> = {};
    for (const question of sessionQuestions) {
      record[question.index] = question;
    }
    return record;
  },
);

const selectQuestionsLength = createSelector(
  selectCurrentSessionQuestions,
  questions => (questions === void 0 ? void 0 : Object.keys(questions).length),
);

const selectCurrentQuestion = createSelector(
  selectCurrentSessionQuestions,
  selectCurrentQuestionIndex,
  (questions, index) =>
    index !== void 0 && questions !== void 0 ? questions[index] : void 0,
);

const selectCurrentQuestionSelectedAnswer = createSelector(
  selectCurrentQuestion,
  question => question?.selectedAnswer,
);

const selectCurrentQuestionAnswered = createSelector(
  selectCurrentQuestion,
  question => question?.answered,
);

const selectFinished = createSelector(
  selectCurrentSessionQuestions,
  questions => {
    if (questions === void 0) {
      return false;
    }

    return Object.values(questions).every(question => question.answered);
  },
);

interface IRootQuestionCounters {
  answered: number;
  correct: number;
  currentStreak: number;
  longestStreak: number;
  seen: Set<VowelId>;
  wrong: number;
}

/**
 * Computes statistics for a set of questions.
 * @param questions The questions to summarize.
 * @param totalItems The total number of items in the quiz.
 * @returns The aggregated statistics.
 * @example
 * ```typescript
 * ```
 */
function computeStatistics(
  questions: Question[],
  totalItems: number,
): IStatistics {
  const counters: IRootQuestionCounters = {
    answered: 0,
    correct: 0,
    currentStreak: 0,
    longestStreak: 0,
    seen: new Set(),
    wrong: 0,
  };

  for (const question of questions) {
    processRootQuestion(counters, question);
  }

  const seenLength = counters.seen.size;
  return {
    answered: counters.answered,
    correct: counters.correct,
    currentStreak: counters.currentStreak,
    itens: totalItems,
    longestStreak: counters.longestStreak,
    seen: counters.seen,
    seenLength,
    unSeen: totalItems - seenLength,
    wrong: counters.wrong,
  };
}

/**
 * Processes a single question and updates counters.
 * @param counters The running statistics counters.
 * @param question The question to process.
 * @example
 * ```typescript
 * ```
 */
function processRootQuestion(
  counters: IRootQuestionCounters,
  question: Question,
): void {
  counters.seen.add(question.vowel.id);
  if (!question.answered) {
    return;
  }
  counters.answered += 1;
  if (question.selectedAnswer === question.vowel.id) {
    counters.correct += 1;
    updateRootStreakCounters(counters);
  } else {
    counters.wrong += 1;
    counters.currentStreak = 0;
  }
}

/**
 * Updates streak counters after a correct answer.
 * @param counters The counters to update.
 * @example
 * ```typescript
 * ```
 */
function updateRootStreakCounters(counters: IRootQuestionCounters): void {
  counters.currentStreak += 1;
  if (counters.currentStreak > counters.longestStreak) {
    counters.longestStreak = counters.currentStreak;
  }
}

const selectStatsBySession = createSelector(
  selectCurrentQuizSessions,
  questionsSelectors.selectQuestionsEntities,
  (sessions, questions) => {
    const stats = sessions.map(session => {
      const sessionQuestions = getQuestionsForSession(session.id, questions);
      return computeStatistics(sessionQuestions, sessionQuestions.length);
    });

    return stats.toReversed();
  },
);

const selectTotalStats = createSelector(
  selectCurrentQuizSessions,
  questionsSelectors.selectQuestionsEntities,
  (sessions, questions) => {
    const allQuestions: Question[] = [];
    for (const session of sessions) {
      allQuestions.push(...getQuestionsForSession(session.id, questions));
    }
    return computeStatistics(allQuestions, Object.keys(vowels).length);
  },
);

const defaultPeriods = [10, 25, 50, 100];

/**
 * Computes simple moving averages for the given rates and periods.
 * @param rates The per-session correct-answer rates.
 * @param periods The window sizes to compute.
 * @returns The moving average entries.
 * @example
 * ```typescript
 * ```
 */
function computeRootAverages(
  rates: number[],
  periods: number[],
): IMovingAverage[] {
  return periods.map(period => {
    const windowRates = rates.slice(-period);
    const sum = windowRates.reduce(
      (accumulator, rate) => accumulator + rate,
      0,
    );
    return { length: period, type: 'SMA' as const, value: sum / period };
  });
}

/**
 * Computes the correct-answer rate for each completed session.
 * @param completed The completed sessions.
 * @param questions The questions entity dictionary.
 * @returns An array of rates, one per session.
 * @example
 * ```typescript
 * ```
 */
function computeRootSessionRates(
  completed: Session[],
  questions: Dictionary<Question>,
): number[] {
  return completed.map(session => {
    const sessionQuestions = getQuestionsForSession(session.id, questions);
    const corrects = sessionQuestions.filter(
      question => question.selectedAnswer === question.vowel.id,
    ).length;
    return corrects / sessionQuestions.length;
  });
}

/**
 * Finds completed sessions where all questions are answered.
 * @param sessions The sessions to filter.
 * @param questions The questions entity dictionary.
 * @returns Sessions where every question has been answered.
 * @example
 * ```typescript
 * ```
 */
function findRootCompletedSessions(
  sessions: Session[],
  questions: Dictionary<Question>,
): Session[] {
  return sessions.filter(session => {
    const sessionQuestions = getQuestionsForSession(session.id, questions);
    return sessionQuestions.every(question => question.answered);
  });
}

const selectMovingAverages = createSelector(
  selectCurrentQuizSessions,
  questionsSelectors.selectQuestionsEntities,
  (sessions, questions): IMovingAverage[] => {
    const completed = findRootCompletedSessions(sessions, questions);
    const { length } = completed;
    if (length === 0) {
      return [];
    }

    const rates = computeRootSessionRates(completed, questions);
    const periods = [
      ...new Set([
        length,
        ...defaultPeriods.filter(period => period <= length),
      ]),
    ]
      .filter(period => period > 0 && period <= length)
      .toSorted((period1, period2) => period1 - period2);

    return computeRootAverages(rates, periods);
  },
);

const selectAllAnsweredQuestions = createSelector(
  selectCurrentQuizSessions,
  questionsSelectors.selectQuestionsEntities,
  (sessions, questions) =>
    sessions
      .flatMap(session => getQuestionsForSession(session.id, questions))
      .filter(question => question.answered)
      .map(({ answeredDate, options, selectedAnswer, type, vowel }) => ({
        answeredDate,
        chosen: options[selectedAnswer],
        correct: vowel,
        type,
      })),
);

const selectEntityMaps = createSelector(
  quizzesSelectors.selectQuizzesEntities,
  sessionsSelectors.selectSessionsEntities,
  questionsSelectors.selectQuestionsEntities,
  (quizzes, sessions, questions) => ({ questions, quizzes, sessions }),
);

const selectAppState = createSelector(
  selectRootState,
  selectEntityMaps,
  (root, entities): State => ({
    currentQuizId: root.currentQuizId,
    questions: entities.questions,
    quizzes: entities.quizzes,
    sessions: entities.sessions,
    version: root.version,
  }),
);

const rootSelectors = {
  selectAllAnsweredQuestions,
  selectAppState,
  selectCurrentQuestion,
  selectCurrentQuestionAnswered,
  selectCurrentQuestionIndex,
  selectCurrentQuestionSelectedAnswer,
  selectCurrentQuiz,
  selectCurrentQuizId,
  selectCurrentQuizSessions,
  selectCurrentQuizSessionsRecord,
  selectCurrentQuizVowelIds,
  selectCurrentSession,
  selectCurrentSessionQuestions,
  selectFinished,
  selectMovingAverages,
  selectQuestionsLength,
  selectRootState,
  selectStatsBySession,
  selectTotalStats,
} as const;

export {
  rootSelectors,
  selectAllAnsweredQuestions,
  selectAppState,
  selectCurrentQuestion,
  selectCurrentQuestionAnswered,
  selectCurrentQuestionIndex,
  selectCurrentQuestionSelectedAnswer,
  selectCurrentQuiz,
  selectCurrentQuizId,
  selectCurrentQuizSessions,
  selectCurrentQuizSessionsRecord,
  selectCurrentQuizVowelIds,
  selectCurrentSession,
  selectCurrentSessionQuestions,
  selectEntityMaps,
  selectFinished,
  selectMovingAverages,
  selectQuestionsLength,
  selectRootState,
  selectStatsBySession,
  selectTotalStats,
};
