import type { ComponentFixture } from '@angular/core/testing';
import type { ISODate, Quiz, QuizId } from '@app/models';

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { QuizService } from '@app/root';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { QuizzesHomeComponent } from './quizzes-home.component';

const buildQuiz = (overrides: Partial<Quiz> = {}): Quiz => ({
  creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
  description: 'Test Description',
  id: 'quiz-1' as QuizId,
  name: 'Test Quiz',
  vowels: [],
  ...overrides,
});

describe(QuizzesHomeComponent, () => {
  let component: QuizzesHomeComponent;
  let fixture: ComponentFixture<QuizzesHomeComponent>;
  let quizzesSignal: ReturnType<typeof signal<Quiz[]>>;
  let quizServiceMock: {
    openQuiz: ReturnType<typeof vi.fn>;
    quizzes: ReturnType<typeof signal<Quiz[]>>;
  };
  const renderWithQuiz = async (quiz: Quiz): Promise<void> => {
    quizzesSignal.set([quiz]);
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    quizzesSignal = signal<Quiz[]>([]);
    quizServiceMock = { openQuiz: vi.fn(), quizzes: quizzesSignal };

    await TestBed.configureTestingModule({
      imports: [QuizzesHomeComponent],
      providers: [{ provide: QuizService, useValue: quizServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(QuizzesHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  describe('selectQuiz', () => {
    it('should call quizService.openQuiz when a quiz is selected', () => {
      const quizService = TestBed.inject(QuizService);
      vi.spyOn(quizService, 'openQuiz');

      const quiz = buildQuiz({ description: 'Test' });
      component.selectQuiz(quiz);

      expect(quizService.openQuiz).toHaveBeenCalledWith('quiz-1');
    });

    it('should call selectQuiz when list item is clicked', async () => {
      const quizService = TestBed.inject(QuizService);
      vi.spyOn(quizService, 'openQuiz');

      // Add a quiz to the store
      const quiz = buildQuiz({ name: 'Quiz 1' });

      await renderWithQuiz(quiz);

      const host = fixture.nativeElement as HTMLElement;
      const listItem = host.querySelector('li');

      expect(listItem).not.toBeNull();

      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- asserted above
      listItem!.click();

      expect(quizService.openQuiz).toHaveBeenCalledWith('quiz-1');
    });
  });

  describe('quizzes signal', () => {
    it('should return quizzes signal', () => {
      const signalValue = component.quizzes;

      expect(signalValue).toBeDefined();
    });
  });

  describe('template rendering', () => {
    it('should display quizzes when available', async () => {
      const quiz = buildQuiz({
        description: 'New Test Description',
        id: 'quiz-new-test' as QuizId,
        name: 'New Test Quiz',
      });

      await renderWithQuiz(quiz);

      const compiled = fixture.nativeElement as HTMLElement;

      expect(compiled.textContent).toContain('New Test Quiz');
      expect(compiled.textContent).toContain('New Test Description');
    });
  });
});
