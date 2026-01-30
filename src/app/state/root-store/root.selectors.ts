/*
 * Root selectors that combine data from multiple feature states.
 * This file is intentionally above the max-lines limit because it serves as
 * the central location for cross-cutting selectors and computed state.
 */
/* eslint-disable max-lines */
import type { Dictionary } from '@ngrx/entity';

import { createFeatureSelector, createSelector } from '@ngrx/store';

import type { IMovingAverage } from '../../models/imoving-average';
import type { IStatistics } from '../../models/istatistics';
import type { Question } from '../../models/question';
import type { State } from '../../models/state';
import type { VowelId } from '../../models/vowel';
import type { RootState } from '../common';

import { vowels } from '../../vowels';
// Import selectors directly to avoid circular dependency through index files
import { questionsSelectors } from '../features/questions/questions.selectors';
import { quizzesSelectors } from '../features/quizzes/quizzes.selectors';
import { sessionsSelectors } from '../features/sessions/sessions.selectors';

/**
 * Select the root state.
 */
export const selectRootState = createFeatureSelector<RootState>('root');

/**
 * Select the current quiz ID.
 */
export const selectCurrentQuizId = createSelector(
  selectRootState,
  state => state.currentQuizId,
);

/**
 * Select the current quiz.
 */
export const selectCurrentQuiz = createSelector(
  quizzesSelectors.selectQuizzesEntities,
  selectCurrentQuizId,

  (quizzes, quizId) =>
    quizId !== undefined ? (quizzes as any)[quizId] : undefined,
);

/**
 * Select the vowel IDs for the current quiz.
 */
export const selectCurrentQuizVowelIds = createSelector(
  selectCurrentQuiz,
  quiz => quiz?.vowels,
);

/**
 * Select sessions for the current quiz.
 */
export const selectCurrentQuizSessions = createSelector(
  selectCurrentQuiz,
  sessionsSelectors.selectSessionsEntities,
  (quiz, sessions) => {
    if (!quiz) {
      return [];
    }
    return Object.values(sessions)
      .filter(
        (session): session is NonNullable<typeof session> =>
          session !== undefined && session.quizId === quiz.id,
      )
      .sort((session1, session2) =>
        session1.creationDate.localeCompare(session2.creationDate),
      );
  },
);

/**
 * Select sessions for the current quiz as a record.
 */
export const selectCurrentQuizSessionsRecord = createSelector(
  selectCurrentQuizSessions,
  sessions =>
    sessions.reduce<Record<string, (typeof sessions)[number]>>(
      (acc, session) => {
        acc[session.id] = session;
        return acc;
      },
      {},
    ),
);

/**
 * Select the current session for the current quiz.
 */
export const selectCurrentSession = createSelector(
  selectCurrentQuiz,
  sessionsSelectors.selectSessionsEntities,
  questionsSelectors.selectQuestionsEntities,
  (quiz, sessions, questions) => {
    if (!quiz) {
      return undefined;
    }

    if (quiz.currentSessionId) {
      return sessions[quiz.currentSessionId];
    }

    // Find a session that's not finished
    const quizSessions = Object.values(sessions).filter(
      (session): session is NonNullable<typeof session> =>
        session !== undefined && session.quizId === quiz.id,
    );
    const notFinished = quizSessions.find(session => {
      const sessionQuestions = Object.values(questions).filter(
        (question): question is NonNullable<typeof question> =>
          question?.sessionId === session.id,
      );
      return sessionQuestions.some(question => !question.answered);
    });
    if (notFinished) {
      return notFinished;
    }
    return quizSessions.at(-1);
  },
);

/**
 * Select the current question index.
 */
export const selectCurrentQuestionIndex = createSelector(
  selectCurrentSession,
  session => session?.currentQuestionIndex,
);

/**
 * Select questions for the current session.
 */
export const selectCurrentSessionQuestions = createSelector(
  selectCurrentSession,
  questionsSelectors.selectQuestionsEntities,
  (session, questions) => {
    if (!session) {
      return undefined;
    }
    return Object.values(questions)
      .filter(
        (question): question is NonNullable<typeof question> =>
          question?.sessionId === session.id,
      )
      .sort((question1, question2) => question1.index - question2.index)
      .reduce<Record<number, Question>>((acc, question) => {
        acc[question.index] = question;
        return acc;
      }, {});
  },
);

/**
 * Select the number of questions in the current session.
 */
export const selectQuestionsLength = createSelector(
  selectCurrentSessionQuestions,
  questions => (questions ? Object.keys(questions).length : undefined),
);

/**
 * Select the current question.
 */
export const selectCurrentQuestion = createSelector(
  selectCurrentSessionQuestions,
  selectCurrentQuestionIndex,
  (questions, index) =>
    index !== undefined && questions ? questions[index] : undefined,
);

/**
 * Select the current question's selected answer.
 */
export const selectCurrentQuestionSelectedAnswer = createSelector(
  selectCurrentQuestion,
  question => question?.selectedAnswer,
);

/**
 * Select whether the current question is answered.
 */
export const selectCurrentQuestionAnswered = createSelector(
  selectCurrentQuestion,
  question => question?.answered,
);

/**
 * Select whether the current session is finished.
 */
export const selectFinished = createSelector(
  selectCurrentSessionQuestions,
  questions =>
    questions !== undefined &&
    !Object.values(questions ?? {}).some(
      question => question && !question.answered,
    ),
);

/**
 * Helper to get questions for a session.
 * @param sessionId
 * @param questions
 * @example
 * ```typescript
 * ```
 */
const getQuestionsForSession = (
  sessionId: string,
  questions: Dictionary<Question>,
) =>
  Object.values(questions).filter(
    (question): question is Question => question?.sessionId === sessionId,
  );

/**
 * Select statistics by session.
 */
export const selectStatsBySession = createSelector(
  selectCurrentQuizSessions,
  questionsSelectors.selectQuestionsEntities,
  (sessions, questions) =>
    sessions
      .map(session => {
        const sessionQuestions = getQuestionsForSession(session.id, questions);
        const stat = sessionQuestions.reduce(
          (acc, curr) => {
            acc.seen.add(curr.vowel.id);

            if (curr.answered) {
              acc.answered++;

              if (curr.selectedAnswer === curr.vowel.id) {
                acc.correct++;
                acc.currentStreak++;
                acc.longestStreak = Math.max(
                  acc.longestStreak,
                  acc.currentStreak,
                );
              } else if (curr.selectedAnswer !== undefined) {
                acc.wrong++;
                acc.currentStreak = 0;
              }
            }

            return acc;
          },
          {
            answered: 0,
            correct: 0,
            currentStreak: 0,
            longestStreak: 0,
            seen: new Set<VowelId>(),
            wrong: 0,
          },
        );

        const itens = sessionQuestions.length;
        const seenLength = stat.seen.size;
        return {
          ...stat,
          itens,
          seenLength,
          unSeen: itens - seenLength,
        } satisfies IStatistics;
      })
      .reverse(),
);

/**
 * Select total stats across all sessions.
 */
export const selectTotalStats = createSelector(
  selectCurrentQuizSessions,
  questionsSelectors.selectQuestionsEntities,
  (sessions, questions) => {
    const stats = sessions
      .flatMap(session => getQuestionsForSession(session.id, questions))
      .reduce(
        (acc, curr) => {
          acc.seen.add(curr.vowel.id);

          if (curr.answered) {
            acc.answered++;

            if (curr.selectedAnswer === curr.vowel.id) {
              acc.correct++;
              acc.currentStreak++;
              acc.longestStreak = Math.max(
                acc.longestStreak,
                acc.currentStreak,
              );
            } else if (curr.selectedAnswer !== undefined) {
              acc.wrong++;
              acc.currentStreak = 0;
            }
          }

          return acc;
        },
        {
          answered: 0,
          correct: 0,
          currentStreak: 0,
          longestStreak: 0,
          seen: new Set<VowelId>(),
          wrong: 0,
        },
      );

    const itens = Object.keys(vowels).length;
    const seenLength = stats.seen.size;
    return {
      ...stats,
      itens,
      seenLength,
      unSeen: itens - seenLength,
    } satisfies IStatistics;
  },
);

const defaultPeriods = [10, 25, 50, 100];

/**
 * Select moving averages for completed sessions.
 */
export const selectMovingAverages = createSelector(
  selectCurrentQuizSessions,
  questionsSelectors.selectQuestionsEntities,
  (sessions, questions) => {
    const completed = sessions.filter(session => {
      const sessionQuestions = getQuestionsForSession(session.id, questions);
      return !sessionQuestions.some(question => !question.answered);
    });

    const { length } = completed;
    if (length === 0) {
      return [];
    }

    const rates = completed.map(session => {
      const sessionQuestions = getQuestionsForSession(session.id, questions);
      const corrects = sessionQuestions.filter(
        question => question.selectedAnswer === question.vowel.id,
      ).length;
      const questionsLength = sessionQuestions.length;
      return corrects / questionsLength;
    });

    const periods = Array.from(
      new Set([length, ...defaultPeriods.filter(period => period <= length)]),
    )
      .filter(period => period > 0 && period <= length)
      .sort((period1, period2) => period1 - period2);

    const averages = periods.map(
      period =>
        ({
          length: period,
          type: 'SMA',
          value:
            rates.slice(-period).reduce((sum, rate) => sum + rate, 0) / period,
        }) as IMovingAverage,
    );

    return averages;
  },
);

/**
 * Select all answered questions.
 */
export const selectAllAnsweredQuestions = createSelector(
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

/**
 * Select the full application state (for compatibility).
 */
export const selectAppState = createSelector(
  selectRootState,
  quizzesSelectors.selectQuizzesEntities,
  sessionsSelectors.selectSessionsEntities,
  questionsSelectors.selectQuestionsEntities,

  (root, quizzes, sessions, questions): State => ({
    currentQuizId: root.currentQuizId,
    questions,
    quizzes,
    sessions,
    version: root.version,
  }),
);

/**
 * All root selectors.
 */
export const rootSelectors = {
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
