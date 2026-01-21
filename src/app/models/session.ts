import { Brand } from 'ts-brand';
import { QuizId } from './quiz';
import { UUID } from './uuid';
import { ISODate } from './iso-date';

/** The unique identifier of a session. */
export type SessionId = Brand<`session-${UUID}`, 'session-id'>;

/** A session represents a user's attempt at taking a quiz. */
export interface Session {
  /** The unique identifier of the quiz this session is associated with. */
  quizId: QuizId;
  /** The unique identifier of this session. */
  id: SessionId;
  /** The date and time when this session was created. */
  creationDate: ISODate;
  /** The index of the current question in the session. */
  currentQuestionIndex: number;
}
