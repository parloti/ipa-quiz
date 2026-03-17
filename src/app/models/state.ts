import type { Dictionary } from '@ngrx/entity';

import type { Question } from './question';
import type { Quiz, QuizId } from './quiz';
import type { Session } from './session';

/** The base structure of the application state. */
interface BaseState {
  /** The version of the state schema. */
  version: number;
}

/** The global state of the application. */
interface State {
  /** The unique identifier of the currently opened quiz, if any. */
  currentQuizId: QuizId | undefined;
  /** The collection of questions across all sessions. */
  questions: Dictionary<Question>;
  /** The collection of quizzes available. */
  quizzes: Dictionary<Quiz>;
  /** The collection of sessions across all quizzes. */
  sessions: Dictionary<Session>;
  /** The version of the state schema. */
  version: number;
}

export type { BaseState, State };
