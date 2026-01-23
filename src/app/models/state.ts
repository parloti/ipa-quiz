import { Question, QuestionId } from './question';
import { Quiz, QuizId } from './quiz';
import { Session, SessionId } from './session';

/** The global state of the application. */
export interface State {
  /** The collection of quizzes available. */
  quizzes: Record<QuizId, Quiz>;
  /** The collection of sessions across all quizzes. */
  sessions: Record<SessionId, Session>;
  /** The collection of questions across all sessions. */
  questions: Record<QuestionId, Question>;
  /** The unique identifier of the currently opened quiz, if any. */
  currentQuizId: QuizId | undefined;
  /** The version of the state schema. */
  version: number;
}

/** The base structure of the application state. */
export interface BaseState {
  /** The version of the state schema. */
  version: number;
}
