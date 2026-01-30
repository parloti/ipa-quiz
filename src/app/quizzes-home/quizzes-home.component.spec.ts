import type { ComponentFixture } from '@angular/core/testing';

import { TestBed } from '@angular/core/testing';
import { Store, StoreModule } from '@ngrx/store';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Quiz, QuizId } from '../models/quiz';

import { QuizService } from '../services/quiz.service';
import {
  actions,
  featureNames,
  questionsReducer,
  quizzesReducer,
  rootReducer,
  sessionsReducer,
} from '../state';
import { QuizzesHomeComponent } from './quizzes-home.component';

describe(QuizzesHomeComponent, () => {
  let component: QuizzesHomeComponent;
  let fixture: ComponentFixture<QuizzesHomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        QuizzesHomeComponent,
        StoreModule.forRoot({ root: rootReducer }),
        StoreModule.forFeature(featureNames.quizzes, quizzesReducer),
        StoreModule.forFeature(featureNames.sessions, sessionsReducer),
        StoreModule.forFeature(featureNames.questions, questionsReducer),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(QuizzesHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBe(true);
  });

  describe('selectQuiz', () => {
    it('should call quizService.openQuiz when a quiz is selected', () => {
      const quizService = TestBed.inject(QuizService);
      vi.spyOn(quizService, 'openQuiz');

      const quiz: Quiz = {
        description: 'Test',
        id: 'quiz-1' as QuizId,
        name: 'Test Quiz',
        vowels: [],
      };
      component.selectQuiz(quiz);

      expect(quizService.openQuiz).toHaveBeenCalledWith('quiz-1');
    });

    it('should call selectQuiz when list item is clicked', async () => {
      const store = TestBed.inject(Store);
      const quizService = TestBed.inject(QuizService);
      vi.spyOn(quizService, 'openQuiz');

      // Add a quiz to the store
      const quiz: Quiz = {
        description: 'Test Description',
        id: 'quiz-1' as QuizId,
        name: 'Quiz 1',
        vowels: [],
      };
      store.dispatch(actions.addQuiz({ quiz }));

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
      const store = TestBed.inject(Store);

      const quiz: Quiz = {
        description: 'Test Description',
        id: 'quiz-1' as QuizId,
        name: 'Quiz 1',
        vowels: [],
      };
      store.dispatch(actions.addQuiz({ quiz }));

      fixture.detectChanges();
      await fixture.whenStable();

      const compiled = fixture.nativeElement as HTMLElement;

      expect(compiled.textContent).toContain('Quiz 1');
      expect(compiled.textContent).toContain('Test Description');
    });
  });
});
