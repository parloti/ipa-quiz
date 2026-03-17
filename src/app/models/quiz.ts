import type { Brand } from 'ts-brand';

import type { ISODate } from './iso-date';
import type { SessionId } from './session';
import type { UUID } from './uuid';
import type { VowelId } from './vowel';

interface Quiz {
  /** The date and time when this quiz was created. */
  creationDate: ISODate;
  /** The unique identifier of the current session, if any. */
  currentSessionId?: SessionId;
  /** A brief description of the quiz. */
  description: string;
  /** The unique identifier of the quiz. */
  id: QuizId;
  /** The friendly name of the quiz to display. */
  name: string;

  /** The list of vowel IDs included in this quiz. */
  vowels: VowelId[];
}

/** The unique identifier of a quiz. */
type QuizId = Brand<`quiz-${1 | 2 | UUID}`, 'quiz-id'>;

export type { Quiz, QuizId };
