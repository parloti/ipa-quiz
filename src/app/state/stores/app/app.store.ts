import { computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';

import type { IMovingAverage } from '../../../models/imoving-average';
import type { IStatistics } from '../../../models/istatistics';
import type { Question } from '../../../models/question';
import type { QuizId } from '../../../models/quiz';
import type { Session, SessionId } from '../../../models/session';
import type { State } from '../../../models/state';
import type { VowelId } from '../../../models/vowel';

import { vowels } from '../../../vowels';
import { QuestionsStore } from '../questions';
import { QuizzesStore } from '../quizzes';
import { SessionsStore } from '../sessions';

interface AppStoreState {
  /** The version of the state schema. */
  version: number;
}

const initialState: AppStoreState = {
  version: 1,
};

const defaultPeriods = [10, 25, 50, 100];

/**
 * Helper to compute statistics from a list of questions.
 * @param questions
 * @param totalItems
 * @example
 * ```typescript
 * ```
 */
function computeStatistics(
  questions: Question[],
  totalItems: number,
): IStatistics {
  const stat = questions.reduce(
    (acc, curr) => {
      acc.seen.add(curr.vowel.id);

      if (curr.answered) {
        acc.answered++;

        if (curr.selectedAnswer === curr.vowel.id) {
          acc.correct++;
          acc.currentStreak++;
          acc.longestStreak = Math.max(acc.longestStreak, acc.currentStreak);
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

  const seenLength = stat.seen.size;
  return {
    ...stat,
    itens: totalItems,
    seenLength,
    unSeen: totalItems - seenLength,
  };
}

/**
 * Root-level signal store that computes cross-store derived state.
 */
export const AppStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(() => {
    const quizzesStore = inject(QuizzesStore);
    const sessionsStore = inject(SessionsStore);
    const questionsStore = inject(QuestionsStore);

    /**
     * Helper: get questions for a session.
     * @param sessionId
     * @example
     * ```typescript
     * ```
     */
    const getQuestionsForSession = (sessionId: SessionId): Question[] =>
      questionsStore.entities().filter(q => q.sessionId === sessionId);

    // Current quiz sessions
    const currentQuizSessions = computed((): Session[] => {
      const quiz = quizzesStore.currentQuiz();
      if (!quiz) return [];
      return sessionsStore
        .entities()
        .filter(s => s.quizId === quiz.id)
        .sort((a, b) => a.creationDate.localeCompare(b.creationDate));
    });

    // Current quiz sessions as a record
    const currentQuizSessionsRecord = computed(() =>
      currentQuizSessions().reduce<Record<string, Session>>((acc, session) => {
        acc[session.id] = session;
        return acc;
      }, {}),
    );

    // Current session (the active one for the current quiz)
    const currentSession = computed((): Session | undefined => {
      const quiz = quizzesStore.currentQuiz();
      if (!quiz) return undefined;

      // If there's an explicit current session, use it
      if (quiz.currentSessionId) {
        return sessionsStore.entityMap()[quiz.currentSessionId];
      }

      // Find a session that's not finished
      const sessions = currentQuizSessions();
      const notFinished = sessions.find(session => {
        const sessionQuestions = getQuestionsForSession(session.id);
        return sessionQuestions.some(q => !q.answered);
      });
      if (notFinished) return notFinished;

      // Return the last session
      return sessions.at(-1);
    });

    // Current question index
    const currentQuestionIndex = computed(
      () => currentSession()?.currentQuestionIndex,
    );

    // Current session questions (sorted and as record by index)
    const currentSessionQuestions = computed(
      (): Record<number, Question> | undefined => {
        const session = currentSession();
        if (!session) return undefined;
        return getQuestionsForSession(session.id)
          .sort((a, b) => a.index - b.index)
          .reduce<Record<number, Question>>((acc, q) => {
            acc[q.index] = q;
            return acc;
          }, {});
      },
    );

    // Questions length
    const questionsLength = computed(() => {
      const questions = currentSessionQuestions();
      return questions ? Object.keys(questions).length : undefined;
    });

    // Current question
    const currentQuestion = computed((): Question | undefined => {
      const questions = currentSessionQuestions();
      const index = currentQuestionIndex();
      return index !== undefined && questions ? questions[index] : undefined;
    });

    // Current question selected answer
    const currentQuestionSelectedAnswer = computed(
      () => currentQuestion()?.selectedAnswer,
    );

    // Current question answered
    const currentQuestionAnswered = computed(() => currentQuestion()?.answered);

    // Is the current session finished?
    const finished = computed(() => {
      const questions = currentSessionQuestions();
      return (
        questions !== undefined &&
        !Object.values(questions).some(q => q && !q.answered)
      );
    });

    // Statistics by session
    const statsBySession = computed((): IStatistics[] =>
      currentQuizSessions()
        .map(session => {
          const sessionQuestions = getQuestionsForSession(session.id);
          return computeStatistics(sessionQuestions, sessionQuestions.length);
        })
        .reverse(),
    );

    // Total stats across all sessions
    const totalStats = computed((): IStatistics => {
      const allQuestions = currentQuizSessions().flatMap(session =>
        getQuestionsForSession(session.id),
      );
      return computeStatistics(allQuestions, Object.keys(vowels).length);
    });

    // Moving averages
    const movingAverages = computed((): IMovingAverage[] => {
      const sessions = currentQuizSessions();
      const completed = sessions.filter(session => {
        const sessionQuestions = getQuestionsForSession(session.id);
        return !sessionQuestions.some(q => !q.answered);
      });

      const { length } = completed;
      if (length === 0) return [];

      const rates = completed.map(session => {
        const sessionQuestions = getQuestionsForSession(session.id);
        const corrects = sessionQuestions.filter(
          q => q.selectedAnswer === q.vowel.id,
        ).length;
        return corrects / sessionQuestions.length;
      });

      const periods = Array.from(
        new Set([length, ...defaultPeriods.filter(p => p <= length)]),
      )
        .filter(p => p > 0 && p <= length)
        .sort((a, b) => a - b);

      return periods.map(period => ({
        length: period,
        type: 'SMA' as const,
        value:
          rates.slice(-period).reduce((sum, rate) => sum + rate, 0) / period,
      }));
    });

    // All answered questions (for confusion matrix, etc.)
    const allAnsweredQuestions = computed(() =>
      currentQuizSessions()
        .flatMap(session => getQuestionsForSession(session.id))
        .filter(q => q.answered)
        .map(({ answeredDate, options, selectedAnswer, type, vowel }) => ({
          answeredDate,
          chosen: options[selectedAnswer as unknown as number],
          correct: vowel,
          type,
        })),
    );

    // Full application state (for cloud sync compatibility)
    const appState = computed(
      (): State => ({
        currentQuizId: quizzesStore.currentQuizId(),
        questions: questionsStore.entityMap(),
        quizzes: quizzesStore.entityMap(),
        sessions: sessionsStore.entityMap(),
        version: 1,
      }),
    );

    return {
      allAnsweredQuestions,
      appState,
      currentQuestion,
      currentQuestionAnswered,
      currentQuestionIndex,
      currentQuestionSelectedAnswer,
      currentQuizSessions,
      currentQuizSessionsRecord,
      currentSession,
      currentSessionQuestions,
      finished,
      movingAverages,
      questionsLength,
      statsBySession,
      totalStats,
    };
  }),
  withMethods(store => {
    const router = inject(Router);
    const quizzesStore = inject(QuizzesStore);

    return {
      /**
       * Navigate back to the home screen.
       * @example
       * ```typescript
       * ```
       */
      goBack(): void {
        void router.navigate(['/']);
      },

      /**
       * Restore the state from storage.
       * @param restoring The state to restore.
       * @example
       * ```typescript
       * ```
       */
      restoreState(restoring: State): void {
        // Restore quizzes
        if (restoring.quizzes) {
          inject(QuizzesStore).initialize();
          // Note: We'd need to extend this to handle full restoration
        }
        // Restore current quiz ID
        if (restoring.currentQuizId) {
          quizzesStore.setCurrentQuizId(restoring.currentQuizId);
        }
      },

      /**
       * Set the current quiz ID.
       * @param quizId The quiz ID to set as current.
       * @example
       * ```typescript
       * ```
       */
      setCurrentQuizId(quizId: QuizId | undefined): void {
        quizzesStore.setCurrentQuizId(quizId);
      },
    };
  }),
  withHooks({
    onInit(store) {
      // Initialize the quizzes store with default quizzes
      inject(QuizzesStore).initialize();
    },
  }),
);
