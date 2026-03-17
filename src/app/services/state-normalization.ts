/* eslint-disable max-lines -- Normalization and denormalization stay together to keep state shape transformations aligned. */
import type {
  ISODate,
  Option,
  Question,
  QuestionId,
  Quiz,
  QuizId,
  Session,
  SessionId,
  State,
  VowelEntity,
  VowelId,
} from '@app/models';

import type {
  INormalizedOption,
  INormalizedQuestion,
  INormalizedQuiz,
  INormalizedSession,
  INormalizedState,
} from './state-normalization.types';

import { defaultQuizzes } from '../default-quizzes';
import { vowels } from '../vowels';

// Build a lookup map for vowels by ID
const vowelById = new Map<VowelId, VowelEntity>(
  Object.values(vowels).map(vowel => [vowel.id, vowel]),
);

const defaultQuizLookup = defaultQuizzes as Record<string, Quiz | undefined>;
const buildQuizzes = (normalized: INormalizedState): Record<QuizId, Quiz> => {
  const quizzes: Record<QuizId, Quiz> = {} as Record<QuizId, Quiz>;
  const quizzesByKey = quizzes as Record<string, Quiz | undefined>;
  for (const normalizedQuiz of Object.values(normalized.quizzes)) {
    const staticQuiz = defaultQuizLookup[normalizedQuiz.id];
    if (staticQuiz !== void 0) {
      quizzesByKey[normalizedQuiz.id] = {
        ...staticQuiz,
        id: normalizedQuiz.id,
        ...(normalizedQuiz.currentSessionId === void 0
          ? {}
          : { currentSessionId: normalizedQuiz.currentSessionId }),
      };
    }
  }
  for (const staticQuiz of Object.values(defaultQuizzes)) {
    if (quizzesByKey[staticQuiz.id] === void 0) {
      quizzesByKey[staticQuiz.id] = { ...staticQuiz };
    }
  }
  return quizzes;
};
const buildSessions = (
  normalized: INormalizedState,
): Record<SessionId, Session> => {
  const sessions: Record<SessionId, Session> = {} as Record<SessionId, Session>;
  for (const normalizedSession of Object.values(normalized.sessions)) {
    sessions[normalizedSession.id] = {
      creationDate: normalizedSession.creationDate as ISODate,
      currentQuestionIndex: normalizedSession.currentQuestionIndex,
      id: normalizedSession.id,
      quizId: normalizedSession.quizId,
    };
  }
  return sessions;
};
const buildOptions = (
  normalizedOptions: Record<string, INormalizedOption>,
): Record<string, Option> => {
  const options: Record<string, Option> = {};
  for (const [optionKey, normalizedOption] of Object.entries(
    normalizedOptions,
  )) {
    options[optionKey] = {
      id: normalizedOption.id,
      type: normalizedOption.type,
      vowelId: normalizedOption.vowelId,
      ...(normalizedOption.soundIndex === void 0
        ? {}
        : { soundIndex: normalizedOption.soundIndex }),
    } as Option;
  }
  return options;
};
const buildQuestion = (
  normalizedQuestion: INormalizedQuestion,
  vowel: VowelEntity,
): Question => {
  const {
    answered,
    answeredDate,
    id,
    index,
    options: normalizedOptions,
    selectedAnswer,
    sessionId,
    type,
    vowelSoundIndex,
  } = normalizedQuestion;
  const options = buildOptions(normalizedOptions);
  const baseQuestion = {
    id,
    index,
    options,
    sessionId,
    type,
    vowel,
  };
  const normalizedDate = answeredDate as ISODate | undefined;
  if (answered && selectedAnswer !== void 0 && normalizedDate !== void 0) {
    return {
      ...baseQuestion,
      answered: true,
      answeredDate: normalizedDate,
      selectedAnswer,
      soundIndex: vowelSoundIndex,
    } as Question;
  }

  return {
    ...baseQuestion,
    answered: false,
    selectedAnswer: void 0,
    soundIndex: vowelSoundIndex,
  } as Question;
};
const buildQuestions = (
  normalized: INormalizedState,
): Record<QuestionId, Question> => {
  const questions: Record<QuestionId, Question> = {} as Record<
    QuestionId,
    Question
  >;
  for (const normalizedQuestion of Object.values(normalized.questions)) {
    const vowel = vowelById.get(normalizedQuestion.vowelId);
    if (vowel !== void 0) {
      questions[normalizedQuestion.id] = buildQuestion(
        normalizedQuestion,
        vowel,
      );
    }
  }
  return questions;
};

/**
 * Denormalize state from cloud by restoring local metadata.
 * @param normalized The normalized state payload.
 * @returns The restored application state.
 * @example
 * ```typescript
 * const restored = denormalizeState(payload);
 * ```
 */
const denormalizeState = (normalized: INormalizedState): State => {
  const quizzes = buildQuizzes(normalized);
  const sessions = buildSessions(normalized);
  const questions = buildQuestions(normalized);

  return {
    currentQuizId: normalized.currentQuizId,
    questions,
    quizzes,
    sessions,
    version: normalized.version,
  };
};

/**
 * Normalize quizzes for cloud sync.
 * @param state The application state to normalize.
 * @returns Normalized quizzes keyed by id.
 * @example
 * ```typescript
 * const normalizedQuizzes = normalizeQuizzes(state);
 * ```
 */
const normalizeQuizzes = (state: State): Record<QuizId, INormalizedQuiz> => {
  const normalizedQuizzes: Record<QuizId, INormalizedQuiz> = {} as Record<
    QuizId,
    INormalizedQuiz
  >;
  const normalizedQuizzesByKey = normalizedQuizzes as Record<
    string,
    INormalizedQuiz | undefined
  >;

  for (const quiz of Object.values(state.quizzes)) {
    if (quiz !== void 0) {
      normalizedQuizzesByKey[quiz.id] = {
        id: quiz.id,
        ...(quiz.currentSessionId === void 0
          ? {}
          : { currentSessionId: quiz.currentSessionId }),
      };
    }
  }

  return normalizedQuizzes;
};

/**
 * Normalize sessions for cloud sync.
 * @param state The application state to normalize.
 * @returns Normalized sessions keyed by id.
 * @example
 * ```typescript
 * const normalizedSessions = normalizeSessions(state);
 * ```
 */
const normalizeSessions = (
  state: State,
): Record<SessionId, INormalizedSession> => {
  const normalizedSessions: Record<SessionId, INormalizedSession> =
    {} as Record<SessionId, INormalizedSession>;

  for (const session of Object.values(state.sessions)) {
    if (session !== void 0) {
      normalizedSessions[session.id] = {
        creationDate: session.creationDate,
        currentQuestionIndex: session.currentQuestionIndex,
        id: session.id,
        quizId: session.quizId,
      };
    }
  }

  return normalizedSessions;
};

/**
 * Normalize questions for cloud sync.
 * @param state The application state to normalize.
 * @returns Normalized questions keyed by id.
 * @example
 * ```typescript
 * const normalizedQuestions = normalizeQuestions(state);
 * ```
 */
const normalizeQuestions = (
  state: State,
): Record<QuestionId, INormalizedQuestion> => {
  const normalizedQuestions: Record<QuestionId, INormalizedQuestion> =
    {} as Record<QuestionId, INormalizedQuestion>;
  const normalizedQuestionsByKey = normalizedQuestions as Record<
    string,
    INormalizedQuestion | undefined
  >;

  for (const question of Object.values(state.questions)) {
    if (question !== void 0) {
      const normalizedOptions: Record<string, INormalizedOption> = {};

      for (const [optionKey, option] of Object.entries(question.options)) {
        normalizedOptions[optionKey] = {
          id: option.id,
          type: option.type,
          vowelId: option.vowelId,
          ...(option.soundIndex === void 0
            ? {}
            : { soundIndex: option.soundIndex }),
        };
      }

      normalizedQuestionsByKey[question.id] = {
        answered: question.answered,
        id: question.id,
        index: question.index,
        options: normalizedOptions,
        selectedAnswer: question.selectedAnswer,
        sessionId: question.sessionId,
        type: question.type,
        vowelId: question.vowel.id,
        ...(question.answeredDate === void 0
          ? {}
          : { answeredDate: question.answeredDate }),
        ...(question.soundIndex === void 0
          ? {}
          : { vowelSoundIndex: question.soundIndex }),
      };
    }
  }

  return normalizedQuestions;
};

/**
 * Normalize state for cloud sync by stripping static metadata.
 * @param state The application state to normalize.
 * @returns A normalized representation for storage.
 * @example
 * ```typescript
 * const normalized = normalizeState(state);
 * ```
 */
const normalizeState = (state: State): INormalizedState => {
  const normalizedQuizzes = normalizeQuizzes(state);
  const normalizedSessions = normalizeSessions(state);
  const normalizedQuestions = normalizeQuestions(state);

  return {
    currentQuizId: state.currentQuizId,
    questions: normalizedQuestions,
    quizzes: normalizedQuizzes,
    sessions: normalizedSessions,
    version: state.version,
  };
};

export type { INormalizedState } from './state-normalization.types';
export { denormalizeState, normalizeState };
