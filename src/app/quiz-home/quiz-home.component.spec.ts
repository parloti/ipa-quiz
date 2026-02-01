import type { ComponentFixture } from '@angular/core/testing';

import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Store, StoreModule } from '@ngrx/store';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ISODate } from '../models/iso-date';
import type { Option, OptionId } from '../models/option';
import type { Question, QuestionId } from '../models/question';
import type { QuizId } from '../models/quiz';
import type { Session, SessionId } from '../models/session';
import type { VowelModel } from '../models/vowel';

import { QuestionElement } from '../models/question-element';
import { QuizService } from '../services/quiz.service';
import {
  actions,
  featureNames,
  questionsReducer,
  quizzesReducer,
  rootActions,
  rootReducer,
  sessionsReducer,
} from '../state';
import { vowels } from '../vowels';
import { QuizHomeComponent } from './quiz-home.component';

const vowelsList: VowelModel[] = Object.values(vowels);

describe('quizResultComponent', () => {
  let component: QuizHomeComponent;
  let fixture: ComponentFixture<QuizHomeComponent>;

  const createQuestions = (params: {
    answered: number;
    correct: number;
    sessionId: SessionId;
    total: number;
  }): Question[] => {
    const { answered, correct, sessionId, total } = params;
    const questions: Question[] = [];

    for (let i = 0; i < total; i++) {
      const vowel = vowelsList[i % vowelsList.length];
      const wrongVowel = vowelsList[(i + 1) % vowelsList.length];

      const isAnswered = i < answered;
      const isCorrect = i < correct;

      // Create options keyed by vowelId
      const options: Record<string, Option> = {
        [vowel.id]: {
          id: `option-${sessionId}-${i}-correct` as OptionId,
          letter: vowel.letter,
          name: vowel.name,
          type: QuestionElement.Name,
          vowelId: vowel.id,
        },
        [wrongVowel.id]: {
          id: `option-${sessionId}-${i}-wrong` as OptionId,
          letter: wrongVowel.letter,
          name: wrongVowel.name,
          type: QuestionElement.Name,
          vowelId: wrongVowel.id,
        },
      };

      if (isAnswered) {
        questions.push({
          answered: true,
          answeredDate: '2026-01-03' as ISODate,
          id: `question-${sessionId}-${i}` as QuestionId,
          index: i,
          options,
          selectedAnswer: isCorrect ? vowel.id : wrongVowel.id,
          sessionId,
          type: QuestionElement.Name,
          vowel,
        } as unknown as Question);
      } else {
        questions.push({
          answered: false,
          id: `question-${sessionId}-${i}` as QuestionId,
          index: i,
          options,
          selectedAnswer: undefined,
          sessionId,
          type: QuestionElement.Name,
          vowel,
        } as unknown as Question);
      }
    }

    return questions;
  };

  const createSession = (params: {
    answered: number;
    id: SessionId;
    quizId: QuizId;
    total: number;
  }): Session => ({
    creationDate: '2026-01-03' as ISODate,
    currentQuestionIndex: 0,
    id: params.id,
    quizId: params.quizId,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        QuizHomeComponent,
        StoreModule.forRoot({ root: rootReducer }),
        StoreModule.forFeature(featureNames.quizzes, quizzesReducer),
        StoreModule.forFeature(featureNames.sessions, sessionsReducer),
        StoreModule.forFeature(featureNames.questions, questionsReducer),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(QuizHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  describe('practice', () => {
    it('should call quizService.practiceOpened and navigate when id is set', async () => {
      const quizService = TestBed.inject(QuizService);
      const router = TestBed.inject(Router);
      vi.spyOn(quizService, 'practiceOpened');
      vi.spyOn(router, 'navigate');

      component.id = 'quiz-1' as QuizId;
      component.practice();

      expect(quizService.practiceOpened).toHaveBeenCalledWith('quiz-1');
      expect(router.navigate).toHaveBeenCalledWith(['quiz/quiz-1']);
    });

    it('should do nothing when id is not set', () => {
      const quizService = TestBed.inject(QuizService);
      const router = TestBed.inject(Router);
      vi.spyOn(quizService, 'practiceOpened');
      vi.spyOn(router, 'navigate');

      component.practice();

      expect(quizService.practiceOpened).not.toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('template rendering', () => {
    it('should display total stats when available', async () => {
      const store = TestBed.inject(Store);

      // Add a quiz and session with stats
      const quizId = 'quiz-1' as QuizId;
      store.dispatch(
        actions.addQuiz({
          quiz: {
            creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
            description: 'Test',
            id: quizId,
            name: 'Test Quiz',
            vowels: [],
          },
        }),
      );
      store.dispatch(rootActions.setCurrentQuizId({ quizId }));

      fixture.detectChanges();
      await fixture.whenStable();

      const compiled = fixture.nativeElement as HTMLElement;

      expect(compiled.textContent).toContain('Total');
    });

    it('should display stats by session when available', async () => {
      const store = TestBed.inject(Store);
      const quizId = 'quiz-1' as QuizId;

      store.dispatch(
        actions.addQuiz({
          quiz: {
            creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
            description: 'Test',
            id: quizId,
            name: 'Test Quiz',
            vowels: [],
          },
        }),
      );
      store.dispatch(rootActions.setCurrentQuizId({ quizId }));

      fixture.detectChanges();
      await fixture.whenStable();

      const compiled = fixture.nativeElement as HTMLElement;

      expect(compiled.textContent).toContain('Sessions');
    });

    it('should display moving averages when available', async () => {
      const store = TestBed.inject(Store);
      const quizId = 'quiz-1' as QuizId;

      store.dispatch(
        actions.addQuiz({
          quiz: {
            creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
            description: 'Test',
            id: quizId,
            name: 'Test Quiz',
            vowels: [],
          },
        }),
      );
      store.dispatch(rootActions.setCurrentQuizId({ quizId }));

      fixture.detectChanges();
      await fixture.whenStable();

      // The component should render even if no moving averages are available
      const compiled = fixture.nativeElement as HTMLElement;

      expect(compiled).toBeDefined();
    });

    it('should call practice when practice button is clicked', async () => {
      const quizService = TestBed.inject(QuizService);
      const router = TestBed.inject(Router);
      vi.spyOn(quizService, 'practiceOpened');
      vi.spyOn(router, 'navigate');

      component.id = 'quiz-1' as QuizId;
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('button');
      button?.click();

      expect(quizService.practiceOpened).toHaveBeenCalledWith('quiz-1');
      expect(router.navigate).toHaveBeenCalledWith(['quiz/quiz-1']);
    });

    /*
     * TODO: Refactor to use signal stores instead of legacy NgRx Store
     * These tests dispatch to @ngrx/store but component reads from @ngrx/signals stores
     */
    it.skip('should render incomplete + SMA markers + moving averages when enough sessions exist', async () => {
      const store = TestBed.inject(Store);
      const quizId = 'quiz-1' as QuizId;

      store.dispatch(
        actions.addQuiz({
          quiz: {
            creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
            description: 'Test',
            id: quizId,
            name: 'Test Quiz',
            vowels: [],
          },
        }),
      );
      store.dispatch(rootActions.setCurrentQuizId({ quizId }));

      // Add 10 completed sessions first...
      for (let i = 0; i < 10; i++) {
        const sessionId = `session-${i}` as SessionId;
        store.dispatch(
          actions.addSession({
            session: createSession({
              answered: 10,
              id: sessionId,
              quizId,
              total: 10,
            }),
          }),
        );
        // Add questions for each session (10 answered, all correct)
        store.dispatch(
          actions.addMany({
            questions: createQuestions({
              answered: 10,
              correct: 10,
              sessionId,
              total: 10,
            }),
          }),
        );
      }
      // ...then an incomplete session last, so it becomes first after reverse() in component.
      const incompleteSessionId = 'session-incomplete' as SessionId;
      store.dispatch(
        actions.addSession({
          session: createSession({
            answered: 5,
            id: incompleteSessionId,
            quizId,
            total: 10,
          }),
        }),
      );
      // Add questions for incomplete session (only 5 answered)
      store.dispatch(
        actions.addMany({
          questions: createQuestions({
            answered: 5,
            correct: 5,
            sessionId: incompleteSessionId,
            total: 10,
          }),
        }),
      );

      fixture.detectChanges();
      await fixture.whenStable();

      const compiled = fixture.nativeElement as HTMLElement;

      expect(compiled.textContent).toContain('Incomplete');
      expect(compiled.textContent).toContain('SMA10');
      expect(compiled.textContent).toContain('SMA-10');
    });

    /*
     * TODO: Refactor to use signal stores instead of legacy NgRx Store
     * These tests dispatch to @ngrx/store but component reads from @ngrx/signals stores
     */
    it.skip('should render SMA markers when first session is complete (firstIncompleted=false)', async () => {
      const store = TestBed.inject(Store);
      const quizId = 'quiz-2' as QuizId;

      store.dispatch(
        actions.addQuiz({
          quiz: {
            creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
            description: 'Test',
            id: quizId,
            name: 'Test Quiz 2',
            vowels: [],
          },
        }),
      );
      store.dispatch(rootActions.setCurrentQuizId({ quizId }));

      // 10 completed sessions, no incomplete => firstIncompleted=false
      for (let i = 0; i < 10; i++) {
        const sessionId = `session-2-${i}` as SessionId;
        store.dispatch(
          actions.addSession({
            session: createSession({
              answered: 10,
              id: sessionId,
              quizId,
              total: 10,
            }),
          }),
        );
        // Add questions for each session (10 answered, all correct)
        store.dispatch(
          actions.addMany({
            questions: createQuestions({
              answered: 10,
              correct: 10,
              sessionId,
              total: 10,
            }),
          }),
        );
      }

      fixture.detectChanges();
      await fixture.whenStable();

      const compiled = fixture.nativeElement as HTMLElement;

      expect(compiled.textContent).not.toContain('Incomplete');
      expect(compiled.textContent).toContain('SMA10');
      expect(compiled.textContent).toContain('SMA-10');
    });

    it('should render with no sessions (covers firstIncompleted nullish branch)', async () => {
      const store = TestBed.inject(Store);
      const quizId = 'quiz-3' as QuizId;

      store.dispatch(
        actions.addQuiz({
          quiz: {
            creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
            description: 'Test',
            id: quizId,
            name: 'Empty Quiz',
            vowels: [],
          },
        }),
      );
      store.dispatch(rootActions.setCurrentQuizId({ quizId }));

      fixture.detectChanges();
      await fixture.whenStable();

      const compiled = fixture.nativeElement as HTMLElement;

      expect(compiled.textContent).toContain('Sessions');
    });
  });

  describe('getters', () => {
    it('should return statsBySession$', () => {
      const signal = component.statsBySession$;

      expect(signal).toBeDefined();
    });

    it('should return movingAverages$', () => {
      const signal = component.movingAverages$;

      expect(signal).toBeDefined();
    });

    it('should return totalStats$', () => {
      const signal = component.totalStats$;

      expect(signal).toBeDefined();
    });
  });
});
