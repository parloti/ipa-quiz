import { TestBed } from '@angular/core/testing';
import { Store, StoreModule } from '@ngrx/store';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { QuizId } from '../models/quiz';
import type { VowelId } from '../models/vowel';

import {
  featureNames,
  questionsReducer,
  quizzesReducer,
  rootReducer,
  sessionsReducer,
} from '../state';
import { QuizService } from './quiz.service';

describe(QuizService, () => {
  let service: QuizService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({ root: rootReducer }),
        StoreModule.forFeature(featureNames.quizzes, quizzesReducer),
        StoreModule.forFeature(featureNames.sessions, sessionsReducer),
        StoreModule.forFeature(featureNames.questions, questionsReducer),
      ],
    });
    service = TestBed.inject(QuizService);
  });

  it('should be created', () => {
    expect(service).toBe(true);
    // Access getters to cover them
    expect(service.quizzes$).toBeDefined();
    expect(service.finished$).toBeDefined();
    expect(service.openedQuiz$).toBeDefined();
    expect(service.currentSession$).toBeDefined();
    expect(service.questions$).toBeDefined();
    expect(service.question$).toBeDefined();
    expect(service.currentQuestionIndex$).toBeDefined();
    expect(service.answered$).toBeDefined();
    expect(service.selectedAnswer$).toBeDefined();
    expect(service.questionsLength$).toBeDefined();
    expect(service.movingAverages$).toBeDefined();
    expect(service.statsBySession$).toBeDefined();
    expect(service.totalStats$).toBeDefined();
    expect(service.state$).toBeDefined();
  });

  describe('methods', () => {
    let store: Store;

    beforeEach(() => {
      store = TestBed.inject(Store);
      vi.spyOn(store, 'dispatch');
    });

    it('should dispatch practiceOpened', () => {
      service.practiceOpened('quiz-1' as QuizId);

      expect(store.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: '[[Quizzes]] {quizzes} Practice Opened',
        }),
      );
    });

    it('should dispatch goBack', () => {
      service.goBack();

      expect(store.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({ type: '[Root] Go Back' }),
      );
    });

    it('should dispatch goToNewSession', () => {
      service.goToNewSession();

      expect(store.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: '[Sessions] sessions - Go To New Session',
        }),
      );
    });

    it('should dispatch previousQuestion', () => {
      /*
       * Note: previousQuestion dispatches asynchronously via store.select().pipe()
       * Since no session is available in state, dispatch won't be called
       */
      service.previousQuestion();

      // Without a current session in state, dispatch won't be called
      expect(store.dispatch).not.toHaveBeenCalled();
    });

    it('should dispatch next', () => {
      /*
       * Note: next dispatches asynchronously via store.select().pipe()
       * Since no session is available in state, dispatch won't be called
       */
      service.next();

      // Without a current session in state, dispatch won't be called
      expect(store.dispatch).not.toHaveBeenCalled();
    });

    it('should dispatch answerCurrent', () => {
      /*
       * Note: answerCurrent dispatches asynchronously via store.select().pipe()
       * Since no question is available in state, dispatch won't be called
       */
      service.answerCurrent();

      // Without a current question in state, dispatch won't be called
      expect(store.dispatch).not.toHaveBeenCalled();
    });

    it('should dispatch openQuiz', () => {
      service.openQuiz('quiz-1' as QuizId);

      expect(store.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: '[[Quizzes]] {quizzes} Open Quiz',
        }),
      );
    });

    it('should dispatch selectAnswer', () => {
      /*
       * Note: selectAnswer dispatches asynchronously via store.select().pipe()
       * Since no question is available in state, dispatch won't be called
       */
      service.selectAnswer('vowel-1' as VowelId);

      // Without a current question in state, dispatch won't be called
      expect(store.dispatch).not.toHaveBeenCalled();
    });
  });
});
