import type { Brand } from 'ts-brand';

import type { ISODate } from './iso-date';
import type { Option } from './option';
import type { QuestionElement } from './question-element';
import type { SessionId } from './session';
import type { UUID } from './uuid';
import type { VowelEntity, VowelId } from './vowel';

/** Represents a question that has been answered. */
interface AnsweredQuestion {
  /** Indicates that the question has been answered. */
  answered: true;
  /** The date and time when the question was answered. */
  answeredDate: ISODate;
  /** The unique identifier of the selected answer vowel. */
  selectedAnswer: VowelId;
}

/** A question within a quiz session. */
type Question = (AnsweredQuestion | UnansweredQuestion) &
  QuestionBase &
  (QuestionWithoutSound | QuestionWithSound);

/** The base properties of a question within a quiz session. */
interface QuestionBase {
  /** The unique identifier of this question. */
  id: QuestionId;
  /** The index of the question within the session. */
  index: number;
  /** The available answer options for this question. */
  options: Record<number | string, Option>;
  /** The unique identifier of the session this question belongs to. */
  sessionId: SessionId;
  vowel: VowelEntity;
}

/** The unique identifier of a question. */
type QuestionId = Brand<`question-${UUID}`, 'question-id'>;

/** Represents a question that includes sound. */
interface QuestionWithoutSound {
  /** The index of the sound to use for this question vowel. */
  soundIndex?: undefined;
  /** The type of question being asked. */
  type: QuestionElement.Letter | QuestionElement.Name;
}

/** Represents a question that includes sound. */
interface QuestionWithSound {
  /** The index of the sound to use for this question vowel. */
  soundIndex: number;
  /** The type of question being asked. */
  type: QuestionElement.Sound;
}

/** Represents a question that has not yet been answered. */
interface UnansweredQuestion {
  /** Indicates that the question has not been answered. */
  answered: false;
  /** The date and time when the question was answered, if applicable. */
  answeredDate?: undefined;
  /** The unique identifier of the selected answer vowel. */
  selectedAnswer: undefined;
}

export type { Question, QuestionId };
