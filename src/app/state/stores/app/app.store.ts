import type {
  IMovingAverage,
  IStatistics,
  Question,
  QuizId,
  Session,
  SessionId,
  State,
  VowelId,
} from '@app/models';

import { computed, inject, Signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';

import { vowels } from '../../../vowels';
import { QuestionsStore } from '../questions';
import { QuizzesStore } from '../quizzes';
import { SessionsStore } from '../sessions';

interface AppStoreState {
  version: number;
}

const initialState: AppStoreState = {
  version: 1,
};

const defaultPeriods = [10, 25, 50, 100];

function getQuestionsForSession(
  questionsStore: QuestionsStore,
  sessionId: SessionId,
): Question[] {
  return questionsStore.getBySessionId(sessionId);
}

function computeStatistics(
  questions: Question[],
  totalItems: number,
): IStatistics {
  let answered = 0;
  let correct = 0;
  let currentStreak = 0;
  let longestStreak = 0;
  let wrong = 0;
  const seen = new Set<VowelId>();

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
}

function createCurrentQuizSessions(
  quizzesStore: QuizzesStore,
  sessionsStore: SessionsStore,
): Signal<Session[]> {
  return computed(() => {
    const quiz = quizzesStore.currentQuiz();
    if (quiz === void 0) {
      return [];
    }

    const quizSessions = sessionsStore
      .entities()
      .filter(session => session.quizId === quiz.id);

    return quizSessions.toSorted((session1, session2) =>
      session1.creationDate.localeCompare(session2.creationDate),
    );
  });
}

function createCurrentQuizSessionsRecord(
  currentQuizSessions: Signal<Session[]>,
): Signal<Record<string, Session>> {
  return computed(() => {
    const record: Record<string, Session> = {};
    for (const session of currentQuizSessions()) {
      record[session.id] = session;
    }
    return record;
  });
}

function createCurrentSession(
  quizzesStore: QuizzesStore,
  sessionsStore: SessionsStore,
  questionsStore: QuestionsStore,
  currentQuizSessions: Signal<Session[]>,
): Signal<Session | undefined> {
  return computed(() => {
    const quiz = quizzesStore.currentQuiz();
    if (quiz === void 0) {
      return void 0;
    }

    if (quiz.currentSessionId !== void 0) {
      return sessionsStore.entityMap()[quiz.currentSessionId];
    }

    const sessions = currentQuizSessions();
    let notFinished: Session | undefined;
    for (const session of sessions) {
      const sessionQuestions = getQuestionsForSession(
        questionsStore,
        session.id,
      );
      if (sessionQuestions.some(question => question.answered === false)) {
        notFinished = session;
        break;
      }
    }

    if (notFinished !== void 0) {
      return notFinished;
    }

    return sessions.at(-1);
  });
}

function createCurrentSessionQuestions(
  currentSession: Signal<Session | void 0>,
  questionsStore: QuestionsStore,
): Signal<Record<number, Question> | undefined> {
  return computed(() => {
    const session = currentSession();
    if (session === void 0) {
      return void 0;
    }

    const sessionQuestions = getQuestionsForSession(
      questionsStore,
      session.id,
    ).toSorted((question1, question2) => question1.index - question2.index);

    const record: Record<number, Question> = {};
    for (const question of sessionQuestions) {
      record[question.index] = question;
    }
    return record;
  });
}

function createCurrentQuestion(
  currentSessionQuestions: Signal<Record<number, Question> | undefined>,
  currentQuestionIndex: Signal<number | undefined>,
): Signal<Question | undefined> {
  return computed(() => {
    const questions = currentSessionQuestions();
    const index = currentQuestionIndex();
    if (questions === void 0 || index === void 0) {
      return void 0;
    }

    return questions[index];
  });
}

function createQuestionsLength(
  currentSessionQuestions: Signal<Record<number, Question> | undefined>,
): Signal<number | undefined> {
  return computed(() => {
    const questions = currentSessionQuestions();
    return questions !== void 0 ? Object.keys(questions).length : void 0;
  });
}

function createFinished(
  currentSessionQuestions: Signal<Record<number, Question> | undefined>,
): Signal<boolean> {
  return computed(() => {
    const questions = currentSessionQuestions();
    if (questions === void 0) {
      return false;
    }

    return Object.values(questions).every(
      question => question.answered === true,
    );
  });
}

function createStatsBySession(
  currentQuizSessions: Signal<Session[]>,
  questionsStore: QuestionsStore,
): Signal<IStatistics[]> {
  return computed(() => {
    const stats = currentQuizSessions().map(session => {
      const sessionQuestions = getQuestionsForSession(
        questionsStore,
        session.id,
      );
      return computeStatistics(sessionQuestions, sessionQuestions.length);
    });

    return stats.toReversed();
  });
}

function createTotalStats(
  currentQuizSessions: Signal<Session[]>,
  questionsStore: QuestionsStore,
): Signal<IStatistics> {
  return computed(() => {
    const allQuestions: Question[] = [];
    for (const session of currentQuizSessions()) {
      allQuestions.push(
        ...getQuestionsForSession(questionsStore, session.id),
      );
    }

    return computeStatistics(allQuestions, Object.keys(vowels).length);
  });
}

function createMovingAverages(
  currentQuizSessions: Signal<Session[]>,
  questionsStore: QuestionsStore,
): Signal<IMovingAverage[]> {
  return computed(() => {
    const completed: Session[] = [];
    for (const session of currentQuizSessions()) {
      const sessionQuestions = getQuestionsForSession(
        questionsStore,
        session.id,
      );
      if (!sessionQuestions.some(question => question.answered === false)) {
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
      ...new Set([length, ...defaultPeriods.filter(period => period <= length)]),
    ]
      .filter(period => period > 0 && period <= length)
      .toSorted((period1, period2) => period1 - period2);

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
}

function createAllAnsweredQuestions(
  currentQuizSessions: Signal<Session[]>,
  questionsStore: QuestionsStore,
): Signal<
  {
    answeredDate: Question['answeredDate'];
    chosen: Question['options'][keyof Question['options']];
    correct: Question['vowel'];
    type: Question['type'];
  }[]
> {
  return computed(() =>
    currentQuizSessions()
      .flatMap(session =>
        getQuestionsForSession(questionsStore, session.id),
      )
      .filter(question => question.answered)
      .map(({ answeredDate, options, selectedAnswer, type, vowel }) => ({
        answeredDate,
        chosen: options[selectedAnswer],
        correct: vowel,
        type,
      })),
  );
}

function createAppState(
  quizzesStore: QuizzesStore,
  sessionsStore: SessionsStore,
  questionsStore: QuestionsStore,
): Signal<State> {
  return computed(() => ({
    currentQuizId: quizzesStore.currentQuizId(),
    questions: questionsStore.entityMap(),
    quizzes: quizzesStore.entityMap(),
    sessions: sessionsStore.entityMap(),
    version: initialState.version,
  }));
}

function createComputedState(
  quizzesStore: QuizzesStore,
  sessionsStore: SessionsStore,
  questionsStore: QuestionsStore,
): {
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
} {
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
  const currentQuestionIndex = computed(() =>
    currentSession()?.currentQuestionIndex,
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
    appState: createAppState(quizzesStore, sessionsStore, questionsStore),
    currentQuestion,
    currentQuestionAnswered: computed(() => currentQuestion()?.answered),
    currentQuestionIndex,
    currentQuestionSelectedAnswer: computed(
      () => currentQuestion()?.selectedAnswer,
    ),
    currentQuizSessions,
    currentQuizSessionsRecord: createCurrentQuizSessionsRecord(
      currentQuizSessions,
    ),
    currentSession,
    currentSessionQuestions,
    finished: createFinished(currentSessionQuestions),
    movingAverages: createMovingAverages(currentQuizSessions, questionsStore),
    questionsLength: createQuestionsLength(currentSessionQuestions),
    statsBySession: createStatsBySession(currentQuizSessions, questionsStore),
    totalStats: createTotalStats(currentQuizSessions, questionsStore),
  };
}

export const AppStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(() =>
    createComputedState(
      inject(QuizzesStore),
      inject(SessionsStore),
      inject(QuestionsStore),
    ),
  ),
  withMethods(store => {
    const router = inject(Router);
    const quizzesStore = inject(QuizzesStore);

    return {
      goBack(): void {
        void router.navigate(['/']);
      },

      restoreState(restoring: State): void {
        quizzesStore.initialize();
        if (restoring.currentQuizId !== void 0) {
          quizzesStore.setCurrentQuizId(restoring.currentQuizId);
        }
      },

      setCurrentQuizId(quizId: QuizId | undefined): void {
        quizzesStore.setCurrentQuizId(quizId);
      },
    };
  }),
  withHooks({
    onInit() {
      inject(QuizzesStore).initialize();
    },
  }),
);
