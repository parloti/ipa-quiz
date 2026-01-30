import type { ComponentFixture } from '@angular/core/testing';
import type { MatRadioChange } from '@angular/material/radio';

import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { StoreModule } from '@ngrx/store';
import { BehaviorSubject } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ISODate } from '../models/iso-date';
import type { Question } from '../models/question';
import type { Quiz, QuizId } from '../models/quiz';
import type { Session, SessionId } from '../models/session';
import type { VowelId, VowelModel } from '../models/vowel';

import { QuestionElement } from '../models/question-element';
import { PhonemeSoundsService } from '../services/phoneme-sounds.service';
import { QuizService } from '../services/quiz.service';
import {
  featureNames,
  questionsReducer,
  quizzesReducer,
  rootReducer,
  sessionsReducer,
} from '../state';
import { vowels } from '../vowels';
import { QuizComponent } from './quiz.component';

const vowelsList: VowelModel[] = Object.values(vowels);

describe(QuizComponent, () => {
  let component: QuizComponent;
  let fixture: ComponentFixture<QuizComponent>;
  let mockQuizService: {
    answerCurrent: ReturnType<typeof vi.fn>;
    answered$: BehaviorSubject<boolean | undefined>;
    currentQuestionIndex$: BehaviorSubject<number | undefined>;
    finished$: BehaviorSubject<boolean | undefined>;
    goToNewSession: ReturnType<typeof vi.fn>;
    next: ReturnType<typeof vi.fn>;
    openedQuiz$: BehaviorSubject<Quiz | undefined>;
    previousQuestion: ReturnType<typeof vi.fn>;
    question$: BehaviorSubject<Question | undefined>;
    questionsLength$: BehaviorSubject<number | undefined>;
    selectAnswer: ReturnType<typeof vi.fn>;
    selectedAnswer$: BehaviorSubject<undefined | VowelId>;
    session$: BehaviorSubject<Session | undefined>;
  };

  let mockPhonemeSoundsService: {
    pickSoundByChars: ReturnType<typeof vi.fn>;
    pickSoundByUnicodes: ReturnType<typeof vi.fn>;
  };

  const testVowel = vowelsList[0];
  const testVowel2 = vowelsList[1];

  const createTestQuiz = (): Quiz => ({
    description: 'A test quiz',
    id: 'quiz-1' as QuizId,
    name: 'Test Quiz',
    vowels: [],
  });

  const createTestQuestion = (
    type: QuestionElement = QuestionElement.Letter,
  ): Question =>
    ({
      answered: false,
      index: 0,
      options: {
        [testVowel2.id]: {
          ...testVowel2,
          type: QuestionElement.Name,
          vowelId: testVowel2.id,
        },
        [testVowel.id]: {
          ...testVowel,
          type: QuestionElement.Name,
          vowelId: testVowel.id,
        },
      },
      selectedAnswer: undefined,
      type,
      vowel: testVowel,
    }) as unknown as Question;

  const createTestSession = (): Session => ({
    creationDate: new Date().toISOString() as ISODate,
    currentQuestionIndex: 0,
    id: 'session-1' as SessionId,
    quizId: 'quiz-1' as QuizId,
  });

  beforeEach(async () => {
    mockQuizService = {
      answerCurrent: vi.fn(),
      answered$: new BehaviorSubject<boolean | undefined>(false),
      currentQuestionIndex$: new BehaviorSubject<number | undefined>(0),
      finished$: new BehaviorSubject<boolean | undefined>(false),
      goToNewSession: vi.fn(),
      next: vi.fn(),
      openedQuiz$: new BehaviorSubject<Quiz | undefined>(createTestQuiz()),
      previousQuestion: vi.fn(),
      question$: new BehaviorSubject<Question | undefined>(
        createTestQuestion(),
      ),
      questionsLength$: new BehaviorSubject<number | undefined>(5),
      selectAnswer: vi.fn(),
      selectedAnswer$: new BehaviorSubject<undefined | VowelId>(undefined),
      session$: new BehaviorSubject<Session | undefined>(createTestSession()),
    };

    mockPhonemeSoundsService = {
      pickSoundByChars: vi.fn(async () => ({
        logoUrl: 'sounds/ipa/logo.png',
        sourceId: 'ipa',
        url: 'sounds/ipa/jill_house/0069.mp3',
        voiceId: 'jill_house',
      })),
      pickSoundByUnicodes: vi.fn(async () => undefined),
    };

    await TestBed.configureTestingModule({
      imports: [
        QuizComponent,
        NoopAnimationsModule,
        StoreModule.forRoot({ root: rootReducer }),
        StoreModule.forFeature(featureNames.quizzes, quizzesReducer),
        StoreModule.forFeature(featureNames.sessions, sessionsReducer),
        StoreModule.forFeature(featureNames.questions, questionsReducer),
      ],
      providers: [
        { provide: QuizService, useValue: mockQuizService },
        { provide: PhonemeSoundsService, useValue: mockPhonemeSoundsService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(QuizComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBe(true);
  });

  describe('signal getters', () => {
    it('should expose selectedAnswer$ signal', () => {
      expect((component as any).selectedAnswer$).toBeDefined();
      expect((component as any).selectedAnswer$()).toBeUndefined();

      mockQuizService.selectedAnswer$.next(testVowel.id);

      expect((component as any).selectedAnswer$()).toBe(testVowel.id);
    });

    it('should expose openedQuiz$ signal', () => {
      expect((component as any).openedQuiz$).toBeDefined();
      expect((component as any).openedQuiz$()).toBeDefined();
      expect((component as any).openedQuiz$()?.name).toBe('Test Quiz');
    });

    it('should expose finished$ signal', () => {
      expect((component as any).finished$).toBeDefined();
      expect((component as any).finished$()).toBe(false);

      mockQuizService.finished$.next(true);

      expect((component as any).finished$()).toBe(true);
    });

    it('should expose openedQuiz$ for quiz data', () => {
      expect((component as any).openedQuiz$).toBeDefined();
      expect((component as any).openedQuiz$()?.name).toBe('Test Quiz');
    });

    it('should expose index$ signal', () => {
      expect((component as any).index$).toBeDefined();
      expect((component as any).index$()).toBe(0);

      mockQuizService.currentQuestionIndex$.next(2);

      expect((component as any).index$()).toBe(2);
    });

    it('should expose question$ signal', () => {
      expect((component as any).question$).toBeDefined();
      expect((component as any).question$()?.vowel).toBe(testVowel);
    });

    it('should expose answered$ signal', () => {
      expect((component as any).answered$).toBeDefined();
      expect((component as any).answered$()).toBe(false);

      mockQuizService.answered$.next(true);

      expect((component as any).answered$()).toBe(true);
    });

    it('should expose questionsLength$ signal', () => {
      expect((component as any).questionsLength$).toBeDefined();
      expect((component as any).questionsLength$()).toBe(5);
    });

    // questionElement was moved to child components

    // vowels was removed from component
  });

  describe('service method calls', () => {
    it('should call quizService.next() when onNext() is called', () => {
      (component as any).onNext();

      expect(mockQuizService.next).toHaveBeenCalledTimes(1);
    });

    it('should call quizService.answerCurrent() when onVerify() is called', () => {
      (component as any).onVerify();

      expect(mockQuizService.answerCurrent).toHaveBeenCalledTimes(1);
    });

    it('should call quizService.goToNewSession() when onNewSession() is called', () => {
      (component as any).onNewSession();

      expect(mockQuizService.goToNewSession).toHaveBeenCalledTimes(1);
    });

    it('should call quizService.previousQuestion() when onPrevious() is called', () => {
      (component as any).onPrevious();

      expect(mockQuizService.previousQuestion).toHaveBeenCalledTimes(1);
    });

    it('should call quizService.selectAnswer() with correct value when selectAnswer() is called', () => {
      // The component method takes VowelId directly, not MatRadioChange
      (component as any).selectAnswer(testVowel.id);

      expect(mockQuizService.selectAnswer).toHaveBeenCalledWith(testVowel.id);
    });
  });

  describe('template rendering', () => {
    it('should display quiz name', () => {
      const h1 = fixture.nativeElement.querySelector('h1');

      expect(h1.textContent).toContain('Test Quiz');
    });

    it('should display question number', () => {
      // The quiz-prompt component displays the index as "1)" for index 0
      const content = fixture.nativeElement.textContent;

      expect(content).toContain('1)');
    });

    it('should display vowel letter for Letter type questions', () => {
      mockQuizService.question$.next(
        createTestQuestion(QuestionElement.Letter),
      );
      fixture.detectChanges();

      const content = fixture.nativeElement.textContent;

      expect(content).toContain(testVowel.letter);
    });

    it('should display vowel name for Name type questions', () => {
      mockQuizService.question$.next(createTestQuestion(QuestionElement.Name));
      fixture.detectChanges();

      const content = fixture.nativeElement.textContent;

      expect(content).toContain(testVowel.name);
    });

    it('should display audio button for Sound type questions', async () => {
      const playSpy = vi
        .spyOn(HTMLMediaElement.prototype, 'play')
        .mockImplementation(async () => undefined);

      const vowelWithSounds = {
        ...testVowel,
        sounds: [
          {
            logoUrl: '/sounds/ipa/logo.png',
            sourceId: 'ipa',
            url: '/sounds/ipa/jill_house/0069.mp3',
            voiceId: 'jill_house',
          },
        ],
      };

      mockQuizService.question$.next({
        ...createTestQuestion(QuestionElement.Sound),
        soundIndex: 0, // soundIndex belongs on the question, not the vowel
        vowel: vowelWithSounds,
      } as Question);
      fixture.detectChanges();

      const audioButton = fixture.nativeElement.querySelector(
        'button[mat-icon-button]',
      );

      expect(audioButton).toBe(true);

      audioButton.click();

      return fixture.whenStable().then(() => {
        expect(playSpy).toHaveBeenCalledWith();

        const audioEl = fixture.nativeElement.querySelector('audio');

        expect(String(audioEl?.src ?? '')).toContain(
          'sounds/ipa/jill_house/0069.mp3',
        );
      });
    });

    it('should render error block for unknown question type', () => {
      mockQuizService.question$.next({
        ...createTestQuestion(QuestionElement.Letter),
        type: 999,
      } as unknown as Question);
      fixture.detectChanges();

      const content = fixture.nativeElement.textContent;

      expect(content).toContain('ERROR:');
    });

    it('should render safely when question is undefined (optional chaining)', () => {
      mockQuizService.question$.next(undefined);
      fixture.detectChanges();

      const content = fixture.nativeElement.textContent;

      expect(content).toContain('ERROR:');
    });

    it('should render and play audio for Sound-type option', async () => {
      const playSpy = vi
        .spyOn(HTMLMediaElement.prototype, 'play')
        .mockImplementation(async () => undefined);

      const vowelWithSounds = {
        ...testVowel,
        sounds: [
          {
            logoUrl: '/sounds/ipa/logo.png',
            sourceId: 'ipa',
            url: '/sounds/ipa/jill_house/0069.mp3',
            voiceId: 'jill_house',
          },
        ],
      };

      const question = {
        ...createTestQuestion(QuestionElement.Name),
        options: {
          [testVowel2.id]: {
            ...testVowel2,
            type: QuestionElement.Name,
            vowelId: testVowel2.id,
          },
          [vowelWithSounds.id]: {
            ...vowelWithSounds,
            soundIndex: 0,
            type: QuestionElement.Sound,
            vowelId: vowelWithSounds.id,
          },
        } as any,
      } satisfies Question;

      mockQuizService.question$.next(question);
      fixture.detectChanges();

      const optionAudioButton = fixture.nativeElement.querySelector(
        'mat-radio-button button[mat-icon-button]',
      ) as HTMLButtonElement | null;

      expect(optionAudioButton).toBe(true);

      optionAudioButton?.click();

      return fixture.whenStable().then(() => {
        expect(playSpy).toHaveBeenCalledWith();

        const audioEl = fixture.nativeElement.querySelector(
          'mat-radio-button audio',
        ) as HTMLAudioElement | null;

        expect(String(audioEl?.src ?? '')).toContain(
          'sounds/ipa/jill_house/0069.mp3',
        );
      });
    });

    it('should render error text for unknown option type', () => {
      const question = {
        ...createTestQuestion(QuestionElement.Name),
        options: {
          [testVowel.id]: {
            ...testVowel,
            type: 999 as unknown as QuestionElement,
            vowelId: testVowel.id,
          },
        } as any,
      } satisfies Question;

      mockQuizService.question$.next(question);
      fixture.detectChanges();

      const content = fixture.nativeElement.textContent;

      expect(content).toContain('ERROR');
    });

    it('should render radio buttons for options', () => {
      fixture.detectChanges();

      const radioButtons =
        fixture.nativeElement.querySelectorAll('mat-radio-button');

      expect(radioButtons).toHaveLength(2);
    });

    it('should call selectAnswer when mat-radio-group emits change', () => {
      const radioGroup = fixture.debugElement.query(By.css('mat-radio-group'));

      radioGroup.triggerEventHandler('change', {
        value: testVowel.id,
      } as MatRadioChange);

      expect(mockQuizService.selectAnswer).toHaveBeenCalledWith(testVowel.id);
    });

    it('should disable radio buttons when answered', () => {
      mockQuizService.answered$.next(true);
      fixture.detectChanges();

      const radioButtons =
        fixture.nativeElement.querySelectorAll('mat-radio-button');
      radioButtons.forEach((btn: HTMLElement) => {
        expect(btn.classList.contains('mat-mdc-radio-disabled')).toBe(true);
      });
    });
  });

  describe('button states', () => {
    it('should disable Previous button when index is 0', () => {
      mockQuizService.currentQuestionIndex$.next(0);
      fixture.detectChanges();

      const buttons = fixture.nativeElement.querySelectorAll('button');
      const previousButton = Array.from(buttons).find((btn: unknown) =>
        (btn as HTMLElement).textContent?.includes('Previous'),
      ) as HTMLButtonElement;

      expect(previousButton.disabled).toBe(true);
    });

    it('should enable Previous button when index > 0', () => {
      mockQuizService.currentQuestionIndex$.next(1);
      fixture.detectChanges();

      const buttons = fixture.nativeElement.querySelectorAll('button');
      const previousButton = Array.from(buttons).find((btn: unknown) =>
        (btn as HTMLElement).textContent?.includes('Previous'),
      ) as HTMLButtonElement;

      expect(previousButton.disabled).toBe(false);
    });

    it('should show Verify button when not answered', () => {
      mockQuizService.answered$.next(false);
      mockQuizService.selectedAnswer$.next(testVowel.id);
      fixture.detectChanges();

      const content = fixture.nativeElement.textContent;

      expect(content).toContain('Verify');
    });

    it('should show Next button when answered', () => {
      mockQuizService.answered$.next(true);
      fixture.detectChanges();

      const content = fixture.nativeElement.textContent;

      expect(content).toContain('Next');
    });

    it('should disable Verify button when no answer selected', () => {
      mockQuizService.selectedAnswer$.next(undefined);
      mockQuizService.answered$.next(false);
      fixture.detectChanges();

      const buttons = fixture.nativeElement.querySelectorAll('button');
      const verifyButton = Array.from(buttons).find((btn: unknown) =>
        (btn as HTMLElement).textContent?.includes('Verify'),
      ) as HTMLButtonElement;

      expect(verifyButton.disabled).toBe(true);
    });

    it('should enable Verify button when answer is selected', () => {
      mockQuizService.selectedAnswer$.next(testVowel.id);
      mockQuizService.answered$.next(false);
      fixture.detectChanges();

      const buttons = fixture.nativeElement.querySelectorAll('button');
      const verifyButton = Array.from(buttons).find((btn: unknown) =>
        (btn as HTMLElement).textContent?.includes('Verify'),
      ) as HTMLButtonElement;

      expect(verifyButton.disabled).toBe(false);
    });

    it('should disable Next button on last question when answered', () => {
      mockQuizService.answered$.next(true);
      mockQuizService.currentQuestionIndex$.next(4);
      mockQuizService.questionsLength$.next(5);
      fixture.detectChanges();

      const buttons = fixture.nativeElement.querySelectorAll('button');
      const nextButton = Array.from(buttons).find((btn: unknown) =>
        (btn as HTMLElement).textContent?.includes('Next'),
      ) as HTMLButtonElement;

      expect(nextButton.disabled).toBe(true);
    });

    it('should show New Session button when finished', () => {
      // Need to be on last question (index 4 when questionsLength is 5)
      mockQuizService.currentQuestionIndex$.next(4);
      mockQuizService.question$.next({ ...createTestQuestion(), index: 4 });
      mockQuizService.finished$.next(true);
      fixture.detectChanges();

      const content = fixture.nativeElement.textContent;

      expect(content).toContain('New Session');
    });

    it('should not show Verify/Next button when finished', () => {
      // Need to be on last question for New Session to replace Verify/Next
      mockQuizService.currentQuestionIndex$.next(4);
      mockQuizService.question$.next({ ...createTestQuestion(), index: 4 });
      mockQuizService.finished$.next(true);
      fixture.detectChanges();

      const buttons = fixture.nativeElement.querySelectorAll('button');
      const verifyNextButton = Array.from(buttons).find(
        (btn: unknown) =>
          (btn as HTMLElement).textContent?.includes('Verify') ||
          (btn as HTMLElement).textContent?.includes('Next'),
      );

      expect(verifyNextButton).toBe(false);
    });
  });

  describe('answer styling', () => {
    it('should apply border-success to correct answer when answered', () => {
      mockQuizService.answered$.next(true);
      mockQuizService.selectedAnswer$.next(testVowel.id);
      fixture.detectChanges();

      const radioButtons =
        fixture.nativeElement.querySelectorAll('mat-radio-button');
      const correctButton = radioButtons[0];

      expect(correctButton.classList.contains('border-success')).toBe(true);
    });

    it('should apply border-danger to wrong selected answer', () => {
      mockQuizService.answered$.next(true);
      mockQuizService.selectedAnswer$.next(testVowel2.id);
      fixture.detectChanges();

      const radioButtons =
        fixture.nativeElement.querySelectorAll('mat-radio-button');
      const wrongButton = radioButtons[1];

      expect(wrongButton.classList.contains('border-danger')).toBe(true);
    });
  });

  describe('button click handlers', () => {
    it('should call next() when Next button is clicked', () => {
      mockQuizService.answered$.next(true);
      mockQuizService.selectedAnswer$.next(testVowel.id);
      mockQuizService.currentQuestionIndex$.next(0);
      mockQuizService.questionsLength$.next(5);
      fixture.detectChanges();

      const buttons = fixture.nativeElement.querySelectorAll('button');
      const nextButton = Array.from(buttons).find((btn: unknown) =>
        (btn as HTMLElement).textContent?.includes('Next'),
      ) as HTMLButtonElement;
      nextButton.click();

      expect(mockQuizService.next).toHaveBeenCalledTimes(1);
    });

    it('should call verify() when Verify button is clicked', () => {
      mockQuizService.answered$.next(false);
      mockQuizService.selectedAnswer$.next(testVowel.id);
      fixture.detectChanges();

      const buttons = fixture.nativeElement.querySelectorAll('button');
      const verifyButton = Array.from(buttons).find((btn: unknown) =>
        (btn as HTMLElement).textContent?.includes('Verify'),
      ) as HTMLButtonElement;
      verifyButton.click();

      expect(mockQuizService.answerCurrent).toHaveBeenCalledTimes(1);
    });

    it('should call previous() when Previous button is clicked', () => {
      mockQuizService.currentQuestionIndex$.next(1);
      fixture.detectChanges();

      const buttons = fixture.nativeElement.querySelectorAll('button');
      const previousButton = Array.from(buttons).find((btn: unknown) =>
        (btn as HTMLElement).textContent?.includes('Previous'),
      ) as HTMLButtonElement;
      previousButton.click();

      expect(mockQuizService.previousQuestion).toHaveBeenCalledTimes(1);
    });

    it('should call newSession() when New Session button is clicked', () => {
      // Set to last question (index 4 when questionsLength is 5)
      const lastQuestion = { ...createTestQuestion(), index: 4 };
      mockQuizService.currentQuestionIndex$.next(4);
      mockQuizService.question$.next(lastQuestion);
      mockQuizService.finished$.next(true);
      fixture.detectChanges();

      const buttons = fixture.nativeElement.querySelectorAll('button');
      const newSessionButton = Array.from(buttons).find((btn: unknown) =>
        (btn as HTMLElement).textContent?.includes('New Session'),
      ) as HTMLButtonElement;
      newSessionButton.click();

      expect(mockQuizService.goToNewSession).toHaveBeenCalledTimes(1);
    });
  });

  describe('chartComponent integration', () => {
    it('should render ChartComponent', () => {
      const chart = fixture.nativeElement.querySelector('app-chart');

      expect(chart).toBe(true);
    });
  });

  describe('option types rendering', () => {
    it('should render Letter type options correctly', () => {
      const question = createTestQuestion();
      question.options = {
        [testVowel2.id]: {
          ...testVowel2,
          type: QuestionElement.Letter,
          vowelId: testVowel2.id,
        },
        [testVowel.id]: {
          ...testVowel,
          type: QuestionElement.Letter,
          vowelId: testVowel.id,
        },
      } as any;
      mockQuizService.question$.next(question);
      fixture.detectChanges();

      const content = fixture.nativeElement.textContent;

      expect(content).toContain(testVowel.letter);
      expect(content).toContain(testVowel2.letter);
    });

    it('should render Name type options correctly', () => {
      const question = createTestQuestion();
      question.options = {
        [testVowel2.id]: {
          ...testVowel2,
          type: QuestionElement.Name,
          vowelId: testVowel2.id,
        },
        [testVowel.id]: {
          ...testVowel,
          type: QuestionElement.Name,
          vowelId: testVowel.id,
        },
      } as any;
      mockQuizService.question$.next(question);
      fixture.detectChanges();

      const content = fixture.nativeElement.textContent;

      expect(content).toContain(testVowel.name);
      expect(content).toContain(testVowel2.name);
    });

    it('should render Sound type options with audio buttons', () => {
      const vowelWithSounds = {
        ...testVowel,
        sounds: [
          {
            logoUrl: '/sounds/ipa/logo.png',
            sourceId: 'ipa',
            url: '/sounds/ipa/jill_house/0069.mp3',
            voiceId: 'jill_house',
          },
        ],
      };
      const vowel2WithSounds = {
        ...testVowel2,
        sounds: [
          {
            logoUrl: '/sounds/ipa/logo.png',
            sourceId: 'ipa',
            url: '/sounds/ipa/john_wells/0079.mp3',
            voiceId: 'john_wells',
          },
        ],
      };
      const question = createTestQuestion();
      question.options = {
        [vowel2WithSounds.id]: {
          ...vowel2WithSounds,
          soundIndex: 0,
          type: QuestionElement.Sound,
          vowelId: vowel2WithSounds.id,
        },
        [vowelWithSounds.id]: {
          ...vowelWithSounds,
          soundIndex: 0,
          type: QuestionElement.Sound,
          vowelId: vowelWithSounds.id,
        },
      } as any;
      mockQuizService.question$.next(question);
      fixture.detectChanges();

      const audioElements = fixture.nativeElement.querySelectorAll('audio');

      expect(audioElements.length).toBeGreaterThanOrEqual(2);
    });

    it('should render ERROR for unknown option type', () => {
      const question = createTestQuestion();
      question.options = {
        [testVowel.id]: {
          ...testVowel,
          type: 'unknown' as unknown as QuestionElement,
          vowelId: testVowel.id,
        },
      } as any;
      mockQuizService.question$.next(question);
      fixture.detectChanges();

      const radioButtons =
        fixture.nativeElement.querySelectorAll('mat-radio-button');

      expect(radioButtons[0].textContent).toContain('ERROR');
    });

    it('should render ERROR for unknown question type', () => {
      const question = createTestQuestion();
      question.type = 'unknown' as unknown as QuestionElement;
      mockQuizService.question$.next(question);
      fixture.detectChanges();

      const content = fixture.nativeElement.textContent;

      expect(content).toContain('ERROR');
    });
  });

  describe('edge cases', () => {
    it('should handle undefined quiz gracefully', () => {
      mockQuizService.openedQuiz$.next(undefined);
      fixture.detectChanges();

      expect((component as any).openedQuiz$()).toBeUndefined();
    });

    it('should handle undefined question gracefully', () => {
      mockQuizService.question$.next(undefined);
      fixture.detectChanges();

      expect((component as any).question$()).toBeUndefined();
    });

    it('should handle undefined index gracefully', () => {
      mockQuizService.currentQuestionIndex$.next(undefined);
      fixture.detectChanges();

      // Component should still render without crashing
      expect((component as any).index$()).toBeUndefined();
    });

    it('should handle undefined questionsLength gracefully', () => {
      mockQuizService.questionsLength$.next(undefined);
      fixture.detectChanges();

      // Component should still render without crashing
      expect((component as any).questionsLength$()).toBeUndefined();
    });
  });
});
