import type { ComponentFixture } from '@angular/core/testing';

import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ISODate } from '../models/iso-date';
import type { Quiz, QuizId } from '../models/quiz';

import { QuizService } from '../services/quiz.service';
import { QuizzesStore } from '../state';
import { QuizzesHomeComponent } from './quizzes-home.component';

describe(QuizzesHomeComponent, () => {
  let component: QuizzesHomeComponent;
  let fixture: ComponentFixture<QuizzesHomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuizzesHomeComponent],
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

      const quiz: Quiz = {
        creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
        description: 'Test',
        id: 'quiz-1' as QuizId,
        name: 'Test Quiz',
        vowels: [],
      };
      component.selectQuiz(quiz);

      expect(quizService.openQuiz).toHaveBeenCalledWith('quiz-1');
    });

    it('should call selectQuiz when list item is clicked', async () => {
      const quizService = TestBed.inject(QuizService);
      vi.spyOn(quizService, 'openQuiz');

      // Add a quiz to the store
      const quiz: Quiz = {
        creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
        description: 'Test Description',
        id: 'quiz-1' as QuizId,
        name: 'Quiz 1',
        vowels: [],
      };
      // Add quiz to signal store
      const quizzesStore = TestBed.inject(QuizzesStore);
      quizzesStore.addQuiz(quiz);

      fixture.detectChanges();
      await fixture.whenStable();

      const listItem = fixture.nativeElement.querySelector('li');
      listItem?.click();

      expect(quizService.openQuiz).toHaveBeenCalledWith('quiz-1');
    });
  });

  describe('quizzes$ getter', () => {
    it('should return quizzes signal', () => {
      const signal = component.quizzes$;

      expect(signal).toBeDefined();
    });
  });

  describe('template rendering', () => {
    it('should display quizzes when available', async () => {
      const quizzesStore = TestBed.inject(QuizzesStore);

      const quiz: Quiz = {
        creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
        description: 'New Test Description',
        id: 'quiz-new-test' as QuizId,
        name: 'New Test Quiz',
        vowels: [],
      };
      quizzesStore.addQuiz(quiz);

      fixture.detectChanges();
      await fixture.whenStable();

      const compiled = fixture.nativeElement as HTMLElement;

      expect(compiled.textContent).toContain('New Test Quiz');
      expect(compiled.textContent).toContain('New Test Description');
    });
  });
});
