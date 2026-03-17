import type { Brand } from 'ts-brand';

import type { ISODate } from './iso-date';
import type { QuizId } from './quiz';
import type { UUID } from './uuid';

/** A session represents a user's attempt at taking a quiz. */
interface Session {
  /** The date and time when this session was created. */
  creationDate: ISODate;
  /** The index of the current question in the session. */
  currentQuestionIndex: number;
  /** The unique identifier of this session. */
  id: SessionId;
  /** The unique identifier of the quiz this session is associated with. */
  quizId: QuizId;
}

/** The unique identifier of a session. */
type SessionId = Brand<`session-${UUID}`, 'session-id'>;

export type { Session, SessionId };
