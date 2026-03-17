/* eslint-disable max-lines -- Shared quiz test fixtures are intentionally centralized for setup reuse. */
import type { WritableSignal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import type {
  ISODate,
  Option,
  OptionId,
  PhonemeSound,
  Question,
  Quiz,
  QuizId,
  Session,
  SessionId,
  VowelId,
} from '@app/models';

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { QuestionElement, VowelModel } from '@app/models';
import {
  PhonemeSoundsService,
  QuizComponent,
  QuizService,
  vowels,
} from '@app/root';
import {
  featureNames,
  questionsReducer,
  quizzesReducer,
  rootReducer,
  sessionsReducer,
} from '@app/state';
import { StoreModule } from '@ngrx/store';
import { vi } from 'vitest';

interface BuildOptionInput {
  optionId: OptionId;
  soundIndex?: number;
  type: QuestionElement;
  vowel: VowelModel;
}

interface CreateTestQuestionInput {
  index?: number;
  options?: Record<OptionId, Option>;
  soundIndex?: number;
  type?: QuestionElement;
  vowel?: VowelModel;
  vowels?: [VowelModel, VowelModel];
}

interface MockPhonemeSoundsService {
  pickSoundByChars: ReturnType<typeof vi.fn>;
  pickSoundByUnicodes: ReturnType<typeof vi.fn>;
}

interface MockQuizService {
  answerCurrent: ReturnType<typeof vi.fn>;
  answered: WritableSignal<boolean | undefined>;
  currentQuestionIndex: WritableSignal<number | undefined>;
  currentSession: WritableSignal<Session | undefined>;
  finished: WritableSignal<boolean | undefined>;
  goToNewSession: ReturnType<typeof vi.fn>;
  next: ReturnType<typeof vi.fn>;
  nextOptionSound: ReturnType<typeof vi.fn>;
  nextQuestionSound: ReturnType<typeof vi.fn>;
  openedQuiz: WritableSignal<Quiz | undefined>;
  previousQuestion: ReturnType<typeof vi.fn>;
  question: WritableSignal<Question | undefined>;
  questionsLength: WritableSignal<number | undefined>;
  selectAnswer: ReturnType<typeof vi.fn>;
  selectedAnswer: WritableSignal<undefined | VowelId>;
}

interface QuizComponentActions {
  onNewSession: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onVerify: () => void;
  selectAnswer: (selectedAnswer: VowelId) => void;
}

interface QuizComponentHarness {
  component: QuizComponent;
  fixture: ComponentFixture<QuizComponent>;
  mockQuizService: MockQuizService;
  testVowel: VowelModel;
  testVowel2: VowelModel;
}

interface QuizComponentSetup {
  mockPhonemeSoundsService: MockPhonemeSoundsService;
  mockQuizService: MockQuizService;
  testVowel: VowelModel;
  testVowel2: VowelModel;
}

interface QuizComponentSignals {
  answered$: WritableSignal<boolean | undefined>;
  finished$: WritableSignal<boolean | undefined>;
  index$: WritableSignal<number | undefined>;
  openedQuiz$: WritableSignal<Quiz | undefined>;
  question$: WritableSignal<Question | undefined>;
  questionsLength$: WritableSignal<number | undefined>;
  selectedAnswer$: WritableSignal<undefined | VowelId>;
}

const getHost = (fixture: ComponentFixture<QuizComponent>): HTMLElement =>
  fixture.nativeElement as HTMLElement;

const getActions = (component: QuizComponent): QuizComponentActions =>
  component as unknown as QuizComponentActions;

const getSignals = (component: QuizComponent): QuizComponentSignals =>
  component as unknown as QuizComponentSignals;

const buildOption = (input: BuildOptionInput): Option => {
  if (input.type === QuestionElement.Sound) {
    return {
      id: input.optionId,
      letter: input.vowel.letter,
      name: input.vowel.name,
      soundIndex: input.soundIndex ?? 0,
      ...(input.vowel.sounds === void 0 ? {} : { sounds: input.vowel.sounds }),
      type: input.type,
      vowelId: input.vowel.id,
    };
  }

  return {
    id: input.optionId,
    letter: input.vowel.letter,
    name: input.vowel.name,
    ...(input.vowel.sounds === void 0 ? {} : { sounds: input.vowel.sounds }),
    type: input.type,
    vowelId: input.vowel.id,
  };
};

const getTestVowels = (): [VowelModel, VowelModel] => {
  const [first, second] = Object.values(vowels).map(
    vowel => new VowelModel(vowel),
  );
  if (first === void 0 || second === void 0) {
    throw new Error('Expected at least two vowels in fixtures.');
  }

  return [first, second];
};

const createTestQuiz = (): Quiz => ({
  creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
  description: 'A test quiz',
  id: 'quiz-1' as QuizId,
  name: 'Test Quiz',
  vowels: [],
});

const createTestSession = (): Session => ({
  creationDate: new Date().toISOString() as ISODate,
  currentQuestionIndex: 0,
  id: 'session-1' as SessionId,
  quizId: 'quiz-1' as QuizId,
});

const createTestQuestion = (input: CreateTestQuestionInput = {}): Question => {
  const [testVowel, testVowel2] = input.vowels ?? getTestVowels();
  const optionId1 = 'option-00000000-0000-0000-0000-000000000001' as OptionId;
  const optionId2 = 'option-00000000-0000-0000-0000-000000000002' as OptionId;
  const options =
    input.options ??
    ({
      [optionId1]: buildOption({
        optionId: optionId1,
        type: QuestionElement.Name,
        vowel: testVowel,
      }),
      [optionId2]: buildOption({
        optionId: optionId2,
        type: QuestionElement.Name,
        vowel: testVowel2,
      }),
    } as Record<OptionId, Option>);

  const question: Question = {
    answered: false,
    index: input.index ?? 0,
    options,
    selectedAnswer: void 0,
    type: input.type ?? QuestionElement.Letter,
    vowel: input.vowel ?? testVowel,
  } as Question;

  if (input.soundIndex !== void 0) {
    (question as { soundIndex?: number }).soundIndex = input.soundIndex;
  }

  return question;
};

const withSounds = (vowel: VowelModel, sounds: PhonemeSound[]): VowelModel =>
  new VowelModel({
    id: vowel.id,
    letter: vowel.letter,
    name: vowel.name,
    sounds,
    symbols: vowel.symbols,
  });

const createMockQuizService = (
  question: Question,
  testSession: Session,
  testQuiz: Quiz,
): MockQuizService => ({
  answerCurrent: vi.fn(),
  answered: signal<boolean | undefined>(false),
  currentQuestionIndex: signal<number | undefined>(0),
  currentSession: signal<Session | undefined>(testSession),
  finished: signal<boolean | undefined>(false),
  goToNewSession: vi.fn(),
  next: vi.fn(),
  nextOptionSound: vi.fn(),
  nextQuestionSound: vi.fn(),
  openedQuiz: signal<Quiz | undefined>(testQuiz),
  previousQuestion: vi.fn(),
  question: signal<Question | undefined>(question),
  questionsLength: signal<number | undefined>(5),
  selectAnswer: vi.fn(),
  selectedAnswer: signal<undefined | VowelId>(void 0),
});

const createMockPhonemeSoundsService = (): MockPhonemeSoundsService => ({
  pickSoundByChars: vi.fn().mockResolvedValue({
    logoUrl: 'sounds/ipa/logo.png',
    sourceId: 'ipa',
    url: 'sounds/ipa/jill_house/0069.mp3',
    voiceId: 'jill_house',
  }),
  pickSoundByUnicodes: vi.fn().mockResolvedValue(void 0),
});

const createQuizComponentSetup = (): QuizComponentSetup => {
  const [testVowel, testVowel2] = getTestVowels();
  const testQuiz = createTestQuiz();
  const testSession = createTestSession();
  const question = createTestQuestion({
    type: QuestionElement.Letter,
    vowels: [testVowel, testVowel2],
  });

  return {
    mockPhonemeSoundsService: createMockPhonemeSoundsService(),
    mockQuizService: createMockQuizService(question, testSession, testQuiz),
    testVowel,
    testVowel2,
  };
};

const configureQuizComponentTestingModule = async (
  setup: QuizComponentSetup,
): Promise<ComponentFixture<QuizComponent>> => {
  await TestBed.configureTestingModule({
    imports: [
      QuizComponent,
      StoreModule.forRoot({ root: rootReducer }),
      StoreModule.forFeature(featureNames.quizzes, quizzesReducer),
      StoreModule.forFeature(featureNames.sessions, sessionsReducer),
      StoreModule.forFeature(featureNames.questions, questionsReducer),
    ],
    providers: [
      { provide: QuizService, useValue: setup.mockQuizService },
      {
        provide: PhonemeSoundsService,
        useValue: setup.mockPhonemeSoundsService,
      },
    ],
  }).compileComponents();

  return TestBed.createComponent(QuizComponent);
};

const setupQuizComponentTest = async (): Promise<QuizComponentHarness> => {
  const setup = createQuizComponentSetup();
  const fixture = await configureQuizComponentTestingModule(setup);
  const component = fixture.componentInstance;
  fixture.detectChanges();

  return {
    component,
    fixture,
    mockQuizService: setup.mockQuizService,
    testVowel: setup.testVowel,
    testVowel2: setup.testVowel2,
  };
};

export {
  buildOption,
  createTestQuestion,
  getActions,
  getHost,
  getSignals,
  getTestVowels,
  setupQuizComponentTest,
  withSounds,
};
export type {
  MockQuizService,
  QuizComponentActions,
  QuizComponentHarness,
  QuizComponentSignals,
};
