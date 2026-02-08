import type { Signal } from '@angular/core';
import type {
  IMovingAverage,
  IStatistics,
  Question,
  Session,
} from '@app/models';

import { computed } from '@angular/core';

import { vowels } from '../../../vowels';
import { getQuestionsForSession } from './app.store.selectors';
import type { QuestionsStoreInstance } from './app.store.types';

const defaultPeriods = [10, 25, 50, 100];

/**
 * Computes stats for a set of questions.
 * @param questions Questions to analyze.
 * @param totalItems Total items in the quiz set.
 * @returns The computed statistics.
 */
export const computeStatistics = (
  questions: Question[],
  totalItems: number,
): IStatistics => {
  let answered = 0;
  let correct = 0;
  let currentStreak = 0;
  let longestStreak = 0;
  let wrong = 0;
  const seen = new Set<Question['vowel']['id']>();

  for (const question of questions) {
    seen.add(question.vowel.id);

    if (question.answered) {
      answered += 1;

      if (question.selectedAnswer === question.vowel.id) {
        correct += 1;
        currentStreak += 1;
        if (currentStreak > longestStreak) {
          longestStreak = currentStreak;
        }
      } else if (question.selectedAnswer !== void 0) {
        wrong += 1;
        currentStreak = 0;
      }
    }
  }

  const seenLength = seen.size;
  return {
    answered,
    correct,
    currentStreak,
    itens: totalItems,
    longestStreak,
    seen,
    seenLength,
    unSeen: totalItems - seenLength,
    wrong,
  };
};

/**
 * Builds statistics per session for the current quiz.
 * @param currentQuizSessions Sessions for the current quiz.
 * @param questionsStore The questions store instance.
 * @returns Statistics per session.
 */
export const createStatsBySession = (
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
 */
export const createTotalStats = (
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
 * Builds moving averages based on completed sessions.
 * @param currentQuizSessions Sessions for the current quiz.
 * @param questionsStore The questions store instance.
 * @returns Moving average values.
 */
export const createMovingAverages = (
  currentQuizSessions: Signal<Session[]>,
  questionsStore: QuestionsStoreInstance,
): Signal<IMovingAverage[]> =>
  computed(() => {
    const completed: Session[] = [];
    for (const session of currentQuizSessions()) {
      const sessionQuestions = getQuestionsForSession(
        questionsStore,
        session.id,
      );
      const answeredCount = sessionQuestions.filter(
        question => question.answered,
      ).length;
      if (answeredCount === sessionQuestions.length) {
        completed.push(session);
      }
    }

    const { length } = completed;
    if (length === 0) {
      return [];
    }

    const rates = completed.map(session => {
      const sessionQuestions = getQuestionsForSession(
        questionsStore,
        session.id,
      );
      const corrects = sessionQuestions.filter(
        question => question.selectedAnswer === question.vowel.id,
      ).length;
      return corrects / sessionQuestions.length;
    });

    const periods = [
      length,
      ...defaultPeriods.filter(period => period <= length),
    ]
      .filter(period => period > 0 && period <= length)
      .toSorted((first, second) => first - second);

    const averages: IMovingAverage[] = [];
    for (const period of periods) {
      let sum = 0;
      const windowRates = rates.slice(-period);
      for (const rate of windowRates) {
        sum += rate;
      }
      averages.push({
        length: period,
        type: 'SMA',
        value: sum / period,
      });
    }

    return averages;
  });

/**
 * Builds a list of answered questions for analytics.
 * @param currentQuizSessions Sessions for the current quiz.
 * @param questionsStore The questions store instance.
 * @returns Answered question details.
 */
export const createAllAnsweredQuestions = (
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
        (
          question,
        ): question is Question & {
          selectedAnswer: Question['selectedAnswer'];
        } => question.answered && question.selectedAnswer !== void 0,
      )
      .map(({ answeredDate, options, selectedAnswer, type, vowel }) => ({
        answeredDate,
        chosen: options[selectedAnswer],
        correct: vowel,
        type,
      })),
  );
