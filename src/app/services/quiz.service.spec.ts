import type {
  IMovingAverage,
  IStatistics,
  Option,
  Question,
  QuestionElement,
  Quiz,
  QuizId,
  Session,
  State,
  VowelEntity,
  VowelId,
} from '@app/models';

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  AppStore,
  QuestionsStore,
  QuizzesStore,
  SessionMethods,
  SessionsStore,
} from '@app/state';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { QuizService } from './quiz.service';

describe(QuizService, () => {
  let service: QuizService;

  beforeEach(() => {
    const emptyStats: IStatistics = {
      answered: 0,
      correct: 0,
      currentStreak: 0,
      itens: 0,
      longestStreak: 0,
      seen: new Set(),
      seenLength: 0,
      unSeen: 0,
      wrong: 0,
    };
    const emptyState: State = {
      currentQuizId: void 0,
      questions: {},
      quizzes: {},
      sessions: {},
      version: 1,
    };
    const appStoreMock = {
      allAnsweredQuestions: signal(
        [] as {
          answeredDate: Question['answeredDate'];
          chosen: Option;
          correct: VowelEntity;
          type: QuestionElement;
        }[],
      ),
      appState: signal<State>(emptyState),
      currentQuestion: signal<Question | undefined>(void 0),
      currentQuestionAnswered: signal<boolean | undefined>(void 0),
      currentQuestionIndex: signal<number | undefined>(void 0),
      currentQuestionSelectedAnswer: signal<undefined | VowelId>(void 0),
      currentSession: signal<Session | undefined>(void 0),
      currentSessionQuestions: signal<Record<number, Question> | undefined>(
        void 0,
      ),
      finished: signal<boolean | undefined>(void 0),
      goBack: vi.fn(),
      movingAverages: signal<IMovingAverage[]>([]),
      questionsLength: signal<number | undefined>(void 0),
      statsBySession: signal<IStatistics[]>([]),
      totalStats: signal<IStatistics>(emptyStats),
    };
    const quizzesStoreMock = {
      currentQuiz: signal<Quiz | undefined>(void 0),
      getById: vi.fn().mockReturnValue(void 0),
      openQuiz: vi.fn(),
      setCurrentQuizId: vi.fn(),
      sortedQuizzes: signal<Quiz[]>([]),
    };
    const sessionsStoreMock = {
      nextQuestion: vi.fn(),
      previousQuestion: vi.fn(),
      updateQuestionIndex: vi.fn(),
    };
    const questionsStoreMock = {
      answerQuestion: vi.fn(),
      selectAnswer: vi.fn(),
      updateOptionSoundIndex: vi.fn(),
      updateQuestionSoundIndex: vi.fn(),
    };
    const sessionMethodsMock = {
      createSession: vi.fn(),
      goToNewSession: vi.fn(),
      practiceOpened: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        QuizService,
        { provide: AppStore, useValue: appStoreMock },
        { provide: QuizzesStore, useValue: quizzesStoreMock },
        { provide: SessionsStore, useValue: sessionsStoreMock },
        { provide: QuestionsStore, useValue: questionsStoreMock },
        { provide: SessionMethods, useValue: sessionMethodsMock },
      ],
    });
    service = TestBed.inject(QuizService);
  });

  it('should be created', () => {
    const signals = [
      service.answered,
      service.currentQuestionIndex,
      service.currentSession,
      service.finished,
      service.movingAverages,
      service.openedQuiz,
      service.question,
      service.questions,
      service.quizzes,
      service.state,
      service.statsBySession,
      service.totalStats,
    ];

    expect(service).toBeDefined();

    for (const signalReference of signals) {
      expect(signalReference).toBeDefined();
    }
  });

  describe('methods', () => {
    let quizzesStore: InstanceType<typeof QuizzesStore>;

    beforeEach(() => {
      quizzesStore = TestBed.inject(QuizzesStore);
    });

    it('should call openQuiz on quizzesStore', () => {
      vi.spyOn(quizzesStore, 'openQuiz');
      service.openQuiz('quiz-1' as QuizId);

      expect(quizzesStore.openQuiz).toHaveBeenCalledWith('quiz-1');
    });

    it('should call appStore.goBack when goBack is called', () => {
      const appStore = TestBed.inject(AppStore);
      vi.spyOn(appStore, 'goBack');
      service.goBack();

      expect(appStore.goBack).toHaveBeenCalledWith();
    });
  });
});
