import type {
  OptionId,
  Question,
  QuestionId,
  Quiz,
  QuizId,
  Session,
  SessionId,
  State,
} from '@app/models';

import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { identity } from 'ts-brand';
import { describe, expect, it, vi } from 'vitest';

import { QuestionsStore, QuizzesStore, SessionsStore } from '../..';
import { defaultQuizzes } from '../../../default-quizzes';
import { QuestionElement } from '../../../models';
import { vowels } from '../../../vowels';
import { AppStore } from './app.store';

interface StoreContext {
  appStore: InstanceType<typeof AppStore>;
  questionsStore: InstanceType<typeof QuestionsStore>;
  quizzesStore: InstanceType<typeof QuizzesStore>;
  sessionsStore: InstanceType<typeof SessionsStore>;
}

const restoredQuestionId =
  'question-00000000-0000-0000-0000-000000000001' as QuestionId;
const restoredQuizId = 'quiz-1' as QuizId;
const restoredSessionId =
  'session-00000000-0000-0000-0000-000000000001' as SessionId;
const restoredOptionId =
  'option-00000000-0000-0000-0000-000000000001' as OptionId;

const configureTestingModule = async (): Promise<void> => {
  await TestBed.configureTestingModule({
    providers: [
      AppStore,
      QuestionsStore,
      QuizzesStore,
      SessionsStore,
      {
        provide: Router,
        useValue: { navigate: vi.fn().mockResolvedValue(true) },
      },
    ],
  }).compileComponents();
};

const createStoreContext = (): StoreContext => ({
  appStore: TestBed.inject(AppStore),
  questionsStore: TestBed.inject(QuestionsStore),
  quizzesStore: TestBed.inject(QuizzesStore),
  sessionsStore: TestBed.inject(SessionsStore),
});

const getDefaultQuizFixture = (): Quiz => {
  const [defaultQuiz] = Object.values(defaultQuizzes);

  if (defaultQuiz === void 0) {
    throw new Error('Expected at least one default quiz fixture');
  }

  return defaultQuiz;
};

const buildSession = (): Session => ({
  creationDate: identity('2026-03-23T12:00:00.000Z'),
  currentQuestionIndex: 0,
  id: restoredSessionId,
  quizId: restoredQuizId,
});

const buildQuestion = (session: Session): Question => {
  const [vowel] = Object.values(vowels);

  if (vowel === void 0) {
    throw new Error('Expected at least one vowel fixture');
  }

  return {
    answered: false,
    id: restoredQuestionId,
    index: 0,
    options: {
      0: {
        id: restoredOptionId,
        letter: vowel.letter,
        name: vowel.name,
        type: QuestionElement.Letter,
        vowelId: vowel.id,
      },
    },
    selectedAnswer: void 0,
    sessionId: session.id,
    type: QuestionElement.Letter,
    vowel,
  };
};

const buildRestoredQuiz = (session: Session): Quiz => ({
  ...getDefaultQuizFixture(),
  currentSessionId: session.id,
});

const buildRestoredState = (): State => {
  const session = buildSession();
  const question = buildQuestion(session);
  const quiz = buildRestoredQuiz(session);

  return {
    currentQuizId: quiz.id,
    questions: { [question.id]: question },
    quizzes: { [quiz.id]: quiz },
    sessions: { [session.id]: session },
    version: 1,
  };
};

const restoreStateIntoStore = (): StoreContext & { restoredState: State } => {
  const restoredState = buildRestoredState();
  const storeContext = createStoreContext();

  storeContext.appStore.restoreState(restoredState);

  return { ...storeContext, restoredState };
};

describe('app store', () => {
  it('is defined', () => {
    expect(AppStore).toBeDefined();
  });

  it('restores quizzes, sessions, and questions from synced state', async () => {
    await configureTestingModule();

    const { questionsStore, quizzesStore, restoredState, sessionsStore } =
      restoreStateIntoStore();

    expect(quizzesStore.currentQuizId()).toBe(restoredState.currentQuizId);
    expect(sessionsStore.getById(restoredSessionId)).toStrictEqual(
      restoredState.sessions[restoredSessionId],
    );
    expect(questionsStore.getById(restoredQuestionId)).toStrictEqual(
      restoredState.questions[restoredQuestionId],
    );
    expect(quizzesStore.getById(restoredQuizId)?.currentSessionId).toBe(
      restoredSessionId,
    );
  });

  it('clears protected synced state and reinitializes default quizzes', async () => {
    await configureTestingModule();

    const { appStore, questionsStore, quizzesStore, sessionsStore } =
      restoreStateIntoStore();

    appStore.clearProtectedState();

    expect(quizzesStore.currentQuizId()).toBeUndefined();
    expect(Object.keys(questionsStore.entityMap())).toHaveLength(0);
    expect(Object.keys(sessionsStore.entityMap())).toHaveLength(0);
    expect(quizzesStore.getById(restoredQuizId)).toStrictEqual(
      getDefaultQuizFixture(),
    );
  });
});
