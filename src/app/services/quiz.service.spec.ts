import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { QuizId } from '../models/quiz';

import {
  AppStore,
  QuestionsStore,
  QuizzesStore,
  SessionMethods,
  SessionsStore,
} from '../state';
import { QuizService } from './quiz.service';

describe(QuizService, () => {
  let service: QuizService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        QuizService,
        AppStore,
        QuizzesStore,
        SessionsStore,
        QuestionsStore,
        SessionMethods,
      ],
    });
    service = TestBed.inject(QuizService);
  });

  it('should be created', () => {
    expect(service).toBeDefined();
    // Access signal properties to cover them
    expect(service.answered).toBeDefined();
    expect(service.finished).toBeDefined();
    expect(service.openedQuiz).toBeDefined();
    expect(service.currentSession).toBeDefined();
    expect(service.questions).toBeDefined();
    expect(service.question).toBeDefined();
    expect(service.currentQuestionIndex).toBeDefined();
    expect(service.quizzes).toBeDefined();
    expect(service.movingAverages).toBeDefined();
    expect(service.statsBySession).toBeDefined();
    expect(service.totalStats).toBeDefined();
    expect(service.state).toBeDefined();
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
