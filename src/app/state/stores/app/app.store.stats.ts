import type { Signal } from '@angular/core';
import type {
  IMovingAverage,
  IStatistics,
  Question,
  Session,
} from '@app/models';

import { computed } from '@angular/core';

import type { QuestionsStoreInstance } from './app.store.types';

import { vowels } from '../../../vowels';
import { getQuestionsForSession } from './app.store.selectors';

const defaultPeriods = [10, 25, 50, 100];

interface IQuestionCounters {
  answered: number;
  correct: number;
  currentStreak: number;
  longestStreak: number;
  seen: Set<Question['vowel']['id']>;
  wrong: number;
}

/**
 * Updates streak counters after a correct answer.
 * @param counters The counters to update.
 * @example
 * ```typescript
 * ```
 */
const updateStreakCounters = (counters: IQuestionCounters): void => {
  counters.currentStreak += 1;
  if (counters.currentStreak > counters.longestStreak) {
    counters.longestStreak = counters.currentStreak;
  }
};

/**
 * Processes a single question and updates counters.
 * @param counters The running statistics counters.
 * @param question The question to process.
 * @example
 * ```typescript
 * ```
 */
const processQuestion = (
  counters: IQuestionCounters,
  question: Question,
): void => {
  counters.seen.add(question.vowel.id);
  if (!question.answered) {
    return;
  }
  counters.answered += 1;
  if (question.selectedAnswer === question.vowel.id) {
    counters.correct += 1;
    updateStreakCounters(counters);
  } else {
    counters.wrong += 1;
    counters.currentStreak = 0;
  }
};

/**
 * Computes stats for a set of questions.
 * @param questions Questions to analyze.
 * @param totalItems Total items in the quiz set.
 * @returns The computed statistics.
 * @example
 * ```typescript
 * ```
 */
const computeStatistics = (
  questions: Question[],
  totalItems: number,
): IStatistics => {
  const counters: IQuestionCounters = {
    answered: 0,
    correct: 0,
    currentStreak: 0,
    longestStreak: 0,
    seen: new Set(),
    wrong: 0,
  };

  for (const question of questions) {
    processQuestion(counters, question);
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
};

/**
 * Builds statistics per session for the current quiz.
 * @param currentQuizSessions Sessions for the current quiz.
 * @param questionsStore The questions store instance.
 * @returns Statistics per session.
 * @example
 * ```typescript
 * ```
 */
const createStatsBySession = (
  currentQuizSessions: Signal<Session[]>,
  questionsStore: QuestionsStoreInstance,
): Signal<IStatistics[]> =>
  computed(() => {
    const stats = currentQuizSessions().map(session => {
      const sessionQuestions = getQuestionsForSession(
        questionsStore,
        session.id,
      );
      return computeStatistics(sessionQuestions, sessionQuestions.length);
    });

    return stats.toReversed();
  });

/**
 * Builds aggregated stats across all sessions.
 * @param currentQuizSessions Sessions for the current quiz.
 * @param questionsStore The questions store instance.
 * @returns Total statistics across sessions.
 * @example
 * ```typescript
 * ```
 */
const createTotalStats = (
  currentQuizSessions: Signal<Session[]>,
  questionsStore: QuestionsStoreInstance,
): Signal<IStatistics> =>
  computed(() => {
    const allQuestions: Question[] = [];
    for (const session of currentQuizSessions()) {
      allQuestions.push(...getQuestionsForSession(questionsStore, session.id));
    }

    return computeStatistics(allQuestions, Object.keys(vowels).length);
  });

/**
 * Filters sessions to only those fully answered.
 * @param sessions The sessions to filter.
 * @param questionsStore The questions store instance.
 * @returns Sessions where all questions are answered.
 * @example
 * ```typescript
 * ```
 */
const findCompletedSessions = (
  sessions: Session[],
  questionsStore: QuestionsStoreInstance,
): Session[] =>
  sessions.filter(session => {
    const sessionQuestions = getQuestionsForSession(questionsStore, session.id);
    return sessionQuestions.every(question => question.answered);
  });

/**
 * Computes the correct-answer rate for each completed session.
 * @param completed The completed sessions.
 * @param questionsStore The questions store instance.
 * @returns An array of rates, one per session.
 * @example
 * ```typescript
 * ```
 */
const computeSessionRates = (
  completed: Session[],
  questionsStore: QuestionsStoreInstance,
): number[] =>
  completed.map(session => {
    const sessionQuestions = getQuestionsForSession(questionsStore, session.id);
    const corrects = sessionQuestions.filter(
      question => question.selectedAnswer === question.vowel.id,
    ).length;
    return corrects / sessionQuestions.length;
  });

/**
 * Computes simple moving averages for the given rates and periods.
 * @param rates The per-session correct-answer rates.
 * @param periods The window sizes to compute.
 * @returns The moving average entries.
 * @example
 * ```typescript
 * ```
 */
const computeAverages = (
  rates: number[],
  periods: number[],
): IMovingAverage[] =>
  periods.map(period => {
    const windowRates = rates.slice(-period);
    const sum = windowRates.reduce(
      (accumulator, rate) => accumulator + rate,
      0,
    );
    return { length: period, type: 'SMA' as const, value: sum / period };
  });

/**
 * Builds moving averages based on completed sessions.
 * @param currentQuizSessions Sessions for the current quiz.
 * @param questionsStore The questions store instance.
 * @returns Moving average values.
 * @example
 * ```typescript
 * ```
 */
const createMovingAverages = (
  currentQuizSessions: Signal<Session[]>,
  questionsStore: QuestionsStoreInstance,
): Signal<IMovingAverage[]> =>
  computed(() => {
    const completed = findCompletedSessions(
      currentQuizSessions(),
      questionsStore,
    );
    const { length } = completed;
    if (length === 0) {
      return [];
    }

    const rates = computeSessionRates(completed, questionsStore);
    const periods = [
      length,
      ...defaultPeriods.filter(period => period <= length),
    ]
      .filter(period => period > 0 && period <= length)
      .toSorted((first, second) => first - second);

    return computeAverages(rates, periods);
  });

/**
 * Builds a list of answered questions for analytics.
 * @param currentQuizSessions Sessions for the current quiz.
 * @param questionsStore The questions store instance.
 * @returns Answered question details.
 * @example
 * ```typescript
 * ```
 */
const createAllAnsweredQuestions = (
  currentQuizSessions: Signal<Session[]>,
  questionsStore: QuestionsStoreInstance,
): Signal<
  {
    answeredDate: Question['answeredDate'];
    chosen: Question['options'][keyof Question['options']];
    correct: Question['vowel'];
    type: Question['type'];
  }[]
> =>
  computed(() =>
    currentQuizSessions()
      .flatMap(session => getQuestionsForSession(questionsStore, session.id))
      .filter(
        (question): question is Extract<Question, { answered: true }> =>
          question.answered,
      )
      .map(({ answeredDate, options, selectedAnswer, type, vowel }) => ({
        answeredDate,
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- selectedAnswer always references a valid option
        chosen: options[selectedAnswer]!,
        correct: vowel,
        type,
      })),
  );

export {
  computeStatistics,
  createAllAnsweredQuestions,
  createMovingAverages,
  createStatsBySession,
  createTotalStats,
};
