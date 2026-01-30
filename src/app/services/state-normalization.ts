import type { ISODate } from '../models/iso-date';
import type { Option, OptionId } from '../models/option';
import type { Question, QuestionId } from '../models/question';
import type { QuestionElement } from '../models/question-element';
import type { Quiz, QuizId } from '../models/quiz';
import type { Session, SessionId } from '../models/session';
import type { State } from '../models/state';
import type { VowelEntity, VowelId } from '../models/vowel';

import { defaultQuizzes } from '../default-quizzes';
import { vowels } from '../vowels';

/**
 * Normalized state for cloud storage - minimal footprint.
 */
export interface INormalizedState {
  currentQuizId: QuizId | undefined;
  questions: Record<QuestionId, INormalizedQuestion>;
  quizzes: Record<QuizId, INormalizedQuiz>;
  sessions: Record<SessionId, INormalizedSession>;
  version: number;
}

/**
 * Normalized option - only user-specific/dynamic data.
 */
interface INormalizedOption {
  id: OptionId;
  soundIndex?: number;
  type: QuestionElement;
  vowelId: VowelId;
}

/**
 * Normalized question - references vowelId instead of embedding full IVowel.
 */
interface INormalizedQuestion {
  answered: boolean;
  answeredDate?: string;
  id: QuestionId;
  index: number;
  options: Record<string, INormalizedOption>;
  selectedAnswer: undefined | VowelId;
  sessionId: SessionId;
  type: QuestionElement;
  vowelId: VowelId;
  vowelSoundIndex?: number;
}

/**
 * Normalized quiz - only user-specific data, no static metadata.
 */
interface INormalizedQuiz {
  currentSessionId?: SessionId;
  id: QuizId;
}

/**
 * Normalized session - no longer contains questions (they're stored separately).
 */
interface INormalizedSession {
  creationDate: string;
  currentQuestionIndex: number;
  id: SessionId;
  quizId: QuizId;
}

// Build a lookup map for vowels by ID
const vowelById = new Map<VowelId, VowelEntity>(
  Object.values(vowels).map(vowel => [vowel.id, vowel]),
);

/**
 * Denormalize state from cloud - restores full IVowel objects from local data.
 * @param normalized
 * @example
 * ```typescript
 * ```
 */
export function denormalizeState(normalized: INormalizedState): State {
  const quizzes: Record<string, Quiz> = {};
  const sessions: Record<string, Session> = {};
  const questions: Record<string, Question> = {};

  // Restore quizzes with static metadata
  for (const normalizedQuiz of Object.values(normalized.quizzes)) {
    // Get static quiz metadata from defaultQuizzes
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const staticQuiz = (defaultQuizzes as any)[normalizedQuiz.id];
    if (!staticQuiz) {
      // Skip unknown quizzes (shouldn't happen, but be safe)
      continue;
    }

    quizzes[normalizedQuiz.id] = {
      ...staticQuiz, // name, description, vowels from local static data
      currentSessionId: normalizedQuiz.currentSessionId,
      id: normalizedQuiz.id,
    };
  }

  // Ensure all default quizzes exist (even if not in cloud state)
  for (const staticQuiz of Object.values(defaultQuizzes)) {
    if (!quizzes[staticQuiz.id]) {
      quizzes[staticQuiz.id] = { ...staticQuiz };
    }
  }

  // Restore sessions
  for (const normalizedSession of Object.values(normalized.sessions ?? {})) {
    sessions[normalizedSession.id] = {
      creationDate: normalizedSession.creationDate as ISODate,
      currentQuestionIndex: normalizedSession.currentQuestionIndex,
      id: normalizedSession.id,
      quizId: normalizedSession.quizId,
    };
  }

  // Restore questions with full vowel objects
  for (const normalizedQuestion of Object.values(normalized.questions ?? {})) {
    // Restore full vowel from local VOWELS array
    const vowel = vowelById.get(normalizedQuestion.vowelId);
    if (!vowel) {
      continue; // Skip if vowel not found (shouldn't happen)
    }

    const options = {} as Record<string, Option>;

    for (const [optionKey, normalizedOption] of Object.entries(
      normalizedQuestion.options ?? {},
    )) {
      options[optionKey] = {
        id: normalizedOption.id,
        soundIndex: normalizedOption.soundIndex,
        type: normalizedOption.type,
        vowelId: normalizedOption.vowelId,
      } as Option;
    }

    const baseQuestion = {
      id: normalizedQuestion.id,
      index: normalizedQuestion.index,
      options,
      sessionId: normalizedQuestion.sessionId,
      type: normalizedQuestion.type,
      vowel,
    };

    if (normalizedQuestion.answered) {
      questions[normalizedQuestion.id] = {
        ...baseQuestion,
        answered: true,
        answeredDate: normalizedQuestion.answeredDate as ISODate,
        selectedAnswer: normalizedQuestion.selectedAnswer!,
        soundIndex: normalizedQuestion.vowelSoundIndex,
      } as Question;
    } else {
      questions[normalizedQuestion.id] = {
        ...baseQuestion,
        answered: false,
        selectedAnswer: undefined,
        soundIndex: normalizedQuestion.vowelSoundIndex,
      } as Question;
    }
  }

  return {
    currentQuizId: normalized.currentQuizId,
    questions: questions as Record<QuestionId, Question>,
    quizzes: quizzes as Record<QuizId, Quiz>,
    sessions: sessions as Record<SessionId, Session>,
    version: normalized.version,
  };
}

/**
 * Normalize state for cloud sync - strips static data.
 * @param state
 * @example
 * ```typescript
 * ```
 */
export function normalizeState(state: State): INormalizedState {
  const normalizedQuizzes: Record<string, INormalizedQuiz> = {};
  const normalizedSessions: Record<string, INormalizedSession> = {};
  const normalizedQuestions: Record<string, INormalizedQuestion> = {};

  // Normalize quizzes - only store user-specific data
  for (const quiz of Object.values(state.quizzes).filter(
    (q): q is NonNullable<typeof q> => q !== undefined,
  )) {
    normalizedQuizzes[quiz.id] = {
      currentSessionId: quiz.currentSessionId,
      id: quiz.id,
    };
  }

  // Normalize sessions
  for (const session of Object.values(state.sessions).filter(
    (s): s is NonNullable<typeof s> => s !== undefined,
  )) {
    normalizedSessions[session.id] = {
      creationDate: session.creationDate,
      currentQuestionIndex: session.currentQuestionIndex,
      id: session.id,
      quizId: session.quizId,
    };
  }

  // Normalize questions
  for (const question of Object.values(state.questions).filter(
    (q): q is NonNullable<typeof q> => q !== undefined,
  )) {
    const normalizedOptions: Record<string, INormalizedOption> = {};

    for (const [optionKey, option] of Object.entries(question.options ?? {})) {
      normalizedOptions[optionKey] = {
        id: option.id,
        soundIndex: option.soundIndex,
        type: option.type,
        vowelId: option.vowelId,
      };
    }

    normalizedQuestions[question.id] = {
      answered: question.answered,
      answeredDate: question.answeredDate,
      id: question.id,
      index: question.index,
      options: normalizedOptions,
      selectedAnswer: question.selectedAnswer,
      sessionId: question.sessionId,
      type: question.type,
      vowelId: question.vowel.id,
      vowelSoundIndex: question.soundIndex,
    };
  }

  return {
    currentQuizId: state.currentQuizId,
    questions: normalizedQuestions as Record<QuestionId, INormalizedQuestion>,
    quizzes: normalizedQuizzes as Record<QuizId, INormalizedQuiz>,
    sessions: normalizedSessions as Record<SessionId, INormalizedSession>,
    version: state.version,
  };
}
