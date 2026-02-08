import type {
  OptionId,
  QuestionElement,
  QuestionId,
  QuizId,
  SessionId,
  VowelId,
} from '@app/models';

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
 * Normalized question - references vowelId instead of embedding full vowel data.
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

/**
 * Normalized state for cloud storage - minimal footprint.
 */
interface INormalizedState {
  currentQuizId: QuizId | undefined;
  questions: Record<QuestionId, INormalizedQuestion>;
  quizzes: Record<QuizId, INormalizedQuiz>;
  sessions: Record<SessionId, INormalizedSession>;
  version: number;
}

export type {
  INormalizedOption,
  INormalizedQuestion,
  INormalizedQuiz,
  INormalizedSession,
  INormalizedState,
};
