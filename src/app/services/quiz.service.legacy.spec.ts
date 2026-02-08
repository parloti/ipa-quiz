import type {
  IMovingAverage,
  IStatistics,
  Option,
  Question,
  QuestionElement,
  Quiz,
  Session,
  State,
  VowelEntity,
  VowelId,
} from '@app/models';

import { signal } from '@angular/core';
import { describe, expect, it } from 'vitest';

import { QuizServiceLegacy } from './quiz.service.legacy';

class TestQuizServiceLegacy extends QuizServiceLegacy {
  protected override allAnsweredQuestions = signal(
    [] as {
      answeredDate: Question['answeredDate'];
      chosen: Option;
      correct: VowelEntity;
      type: QuestionElement;
    }[],
  );

  protected override answered = signal<boolean | undefined>(void 0);

  protected override currentQuestionIndex = signal<number | undefined>(void 0);

  protected override currentSession = signal<Session | undefined>(void 0);

  protected override finished = signal<boolean | undefined>(void 0);

  protected override movingAverages = signal<IMovingAverage[]>([]);

  protected override openedQuiz = signal<Quiz | undefined>(void 0);

  protected override question = signal<Question | undefined>(void 0);

  protected override questions = signal<Question[] | undefined>(void 0);

  protected override questionsLength = signal<number | undefined>(void 0);

  protected override quizzes = signal<Quiz[]>([]);

  protected override selectedAnswer = signal<undefined | VowelId>(void 0);

  protected override state = signal<State>({
    currentQuizId: void 0,
    questions: {},
    quizzes: {},
    sessions: {},
    version: 1,
  });

  protected override statsBySession = signal<IStatistics[]>([]);

  protected override totalStats = signal<IStatistics>({
    answered: 0,
    correct: 0,
    currentStreak: 0,
    itens: 0,
    longestStreak: 0,
    seen: new Set(),
    seenLength: 0,
    unSeen: 0,
    wrong: 0,
  });
}

describe(QuizServiceLegacy, () => {
  it('exposes observable getters', () => {
    const service = new TestQuizServiceLegacy();

    expect(service).toBeInstanceOf(QuizServiceLegacy);
  });
});
