import { Brand } from 'ts-brand';
import { SessionId } from './session';
import { UUID } from './uuid';
import { VowelId } from './vowel';

/** The unique identifier of a quiz. */
export type QuizId = Brand<`quiz-${1 | 2 | UUID}`, 'quiz-id'>;

export interface Quiz {
  /** The friendly name of the quiz to display. */
  name: string;
  /** A brief description of the quiz. */
  description: string;
  /** The unique identifier of the quiz. */
  id: QuizId;
  /** The unique identifier of the current session, if any. */
  currentSessionId?: SessionId;
  /** The list of vowel IDs included in this quiz. */
  vowels: VowelId[];
}
