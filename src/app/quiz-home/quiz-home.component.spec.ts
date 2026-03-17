import type { ComponentFixture } from '@angular/core/testing';
import type {
  IMovingAverage,
  IStatistics,
  Question,
  QuizId,
} from '@app/models';

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { QuizService } from '@app/root';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { QuizHomeComponent } from './quiz-home.component';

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

interface AnsweredQuestionSummary {
  answeredDate: Question['answeredDate'];
  chosen: Question['options'][keyof Question['options']];
  correct: Question['vowel'];
  type: Question['type'];
}

describe(QuizHomeComponent, () => {
  let component: QuizHomeComponent;
  let fixture: ComponentFixture<QuizHomeComponent>;
  let quizServiceMock: {
    allAnsweredQuestions: ReturnType<typeof signal<AnsweredQuestionSummary[]>>;
    movingAverages: ReturnType<typeof signal<IMovingAverage[]>>;
    practiceOpened: ReturnType<typeof vi.fn>;
    statsBySession: ReturnType<typeof signal<IStatistics[]>>;
    totalStats: ReturnType<typeof signal<IStatistics | undefined>>;
  };
  let routerMock: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    quizServiceMock = {
      allAnsweredQuestions: signal<AnsweredQuestionSummary[]>([]),
      movingAverages: signal<IMovingAverage[]>([]),
      practiceOpened: vi.fn(),
      statsBySession: signal<IStatistics[]>([]),
      totalStats: signal<IStatistics | undefined>(emptyStats),
    };
    routerMock = { navigate: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [QuizHomeComponent],
      providers: [
        { provide: QuizService, useValue: quizServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(QuizHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates the component', () => {
    expect(component).toBeDefined();
  });

  it('opens practice when quiz id is set', () => {
    component.id = 'quiz-1' as QuizId;

    component.practice();

    expect(quizServiceMock.practiceOpened).toHaveBeenCalledWith('quiz-1');
    expect(routerMock.navigate).toHaveBeenCalledWith(['quiz/quiz-1']);
  });

  it('does nothing when quiz id is missing', () => {
    component.practice();

    expect(quizServiceMock.practiceOpened).not.toHaveBeenCalled();
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });
});
