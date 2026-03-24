import type { Question, State, VowelEntity } from '@app/models';
import type { User } from 'firebase/auth';

import { TestBed } from '@angular/core/testing';
import { QuestionElement } from '@app/models';
import { AppStore } from '@app/state';
import { expect, vi } from 'vitest';

import { vowels } from '../vowels';
import { CloudSyncService } from './cloud-sync.service';
import { FirebaseAuthService } from './firebase-auth.service';
import { FirebaseService } from './firebase.service';
import { PhonemeSoundsService } from './phoneme-sounds.service';

interface AppStoreMock {
  clearProtectedState: ReturnType<typeof vi.fn>;
  restoreState: ReturnType<typeof vi.fn>;
}

interface CloudSyncMock {
  clearUser: ReturnType<typeof vi.fn>;
  fetchRemoteState: ReturnType<typeof vi.fn>;
  setUser: ReturnType<typeof vi.fn>;
}

interface FirebaseServiceMock {
  getAuth: ReturnType<typeof vi.fn>;
  init: ReturnType<typeof vi.fn>;
}

interface PhonemeSoundsServiceMock {
  listSoundsByChars: ReturnType<typeof vi.fn>;
  listSoundsByUnicodes: ReturnType<typeof vi.fn>;
}

interface ServiceSpecContext {
  appStoreMock: AppStoreMock;
  cloudSyncMock: CloudSyncMock;
  firebaseServiceMock: FirebaseServiceMock;
  phonemeSoundsServiceMock: PhonemeSoundsServiceMock;
  service: FirebaseAuthService;
}

const buildUser = (overrides: Partial<User> = {}): User =>
  ({
    emailVerified: true,
    isAnonymous: false,
    uid: 'user-1',
    ...overrides,
  }) as User;

const handleUser = async (
  service: FirebaseAuthService,
  user: undefined | User,
): Promise<void> => {
  const internalHandleUser = (
    service as unknown as {
      handleUser: (nextUser: undefined | User) => Promise<void>;
    }
  ).handleUser;

  await internalHandleUser.call(service, user);
};

const createDeferred = <T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
} => {
  let resolvePromise = (value: T): void => {
    void value;
    throw new Error('Deferred promise resolver was not initialized.');
  };

  const promise = new Promise<T>(resolve => {
    resolvePromise = resolve;
  });

  return {
    promise,
    resolve: resolvePromise,
  };
};

const buildRemoteState = (): State => ({
  currentQuizId: void 0,
  questions: {},
  quizzes: {},
  sessions: {},
  version: 1,
});

const cloneVowel = (vowelId: keyof typeof vowels): VowelEntity => {
  const vowel = vowels[vowelId];

  if (vowel === void 0) {
    throw new Error(`Missing vowel fixture for ${String(vowelId)}`);
  }

  const clonedSounds = vowel.sounds?.map(sound => ({ ...sound }));

  return {
    id: vowel.id,
    letter: vowel.letter,
    name: vowel.name,
    ...(clonedSounds === void 0 ? {} : { sounds: clonedSounds }),
    symbols: vowel.symbols.map(symbol => ({ ...symbol })),
  };
};

const findVowelIdByName = (name: string): keyof typeof vowels => {
  const vowelId = Object.keys(vowels).find(candidateId => {
    const vowel = vowels[candidateId as keyof typeof vowels];

    return vowel?.name === name;
  });

  if (vowelId === void 0) {
    throw new Error(`Missing vowel fixture named ${name}`);
  }

  return vowelId as keyof typeof vowels;
};

const buildSoundQuestion = (): Question => {
  const stemVowel = cloneVowel(findVowelIdByName('Open front unrounded'));
  const optionVowel = cloneVowel(findVowelIdByName('Close front unrounded'));
  const optionSounds = optionVowel.sounds?.map(sound => ({ ...sound }));

  return {
    answered: false,
    id: 'question-1' as Question['id'],
    index: 0,
    options: {
      'option-1': {
        id: 'option-1' as never,
        letter: optionVowel.letter,
        name: optionVowel.name,
        ...(optionSounds === void 0 ? {} : { sounds: optionSounds }),
        type: QuestionElement.Letter,
        vowelId: optionVowel.id,
      },
    },
    selectedAnswer: void 0,
    sessionId: 'session-1' as never,
    soundIndex: 0,
    type: QuestionElement.Sound,
    vowel: stemVowel,
  };
};

const buildRemoteStateRequiringSoundEnrichment = (): State => ({
  currentQuizId: void 0,
  questions: { ['question-1' as Question['id']]: buildSoundQuestion() },
  quizzes: {},
  sessions: {},
  version: 1,
});

const createMocks = (): Omit<ServiceSpecContext, 'service'> => ({
  appStoreMock: {
    clearProtectedState: vi.fn(),
    restoreState: vi.fn(),
  },
  cloudSyncMock: {
    clearUser: vi.fn(),
    fetchRemoteState: vi.fn().mockResolvedValue(void 0),
    setUser: vi.fn(),
  },
  firebaseServiceMock: {
    getAuth: vi.fn(),
    init: vi.fn(),
  },
  phonemeSoundsServiceMock: {
    listSoundsByChars: vi.fn().mockResolvedValue([]),
    listSoundsByUnicodes: vi.fn().mockResolvedValue([]),
  },
});

const configureTestingModule = (
  mocks: Omit<ServiceSpecContext, 'service'>,
): void => {
  TestBed.configureTestingModule({
    providers: [
      FirebaseAuthService,
      { provide: AppStore, useValue: mocks.appStoreMock },
      { provide: CloudSyncService, useValue: mocks.cloudSyncMock },
      { provide: FirebaseService, useValue: mocks.firebaseServiceMock },
      {
        provide: PhonemeSoundsService,
        useValue: mocks.phonemeSoundsServiceMock,
      },
    ],
  });
};

const createServiceSpecContext = (): ServiceSpecContext => {
  const mocks = createMocks();

  configureTestingModule(mocks);

  return {
    ...mocks,
    service: TestBed.inject(FirebaseAuthService),
  };
};

const expectProtectedStateCleared = (
  appStoreMock: AppStoreMock,
  cloudSyncMock: CloudSyncMock,
  uid: string,
): void => {
  expect(appStoreMock.clearProtectedState).toHaveBeenCalledWith();
  expect(cloudSyncMock.clearUser).toHaveBeenCalledWith();
  expect(cloudSyncMock.setUser).not.toHaveBeenCalledWith(uid);
};

const setupSoundEnrichmentRace = (
  cloudSyncMock: CloudSyncMock,
  phonemeSoundsServiceMock: PhonemeSoundsServiceMock,
): ReturnType<typeof createDeferred<Record<string, never>[]>> => {
  const deferredSounds = createDeferred<Record<string, never>[]>();

  phonemeSoundsServiceMock.listSoundsByChars.mockReturnValue(
    deferredSounds.promise,
  );
  cloudSyncMock.fetchRemoteState.mockResolvedValue(
    buildRemoteStateRequiringSoundEnrichment(),
  );

  return deferredSounds;
};

export {
  buildRemoteState,
  buildUser,
  createDeferred,
  createServiceSpecContext,
  expectProtectedStateCleared,
  handleUser,
  setupSoundEnrichmentRace,
};

export type { ServiceSpecContext };
