import { Brand } from 'ts-brand';
import { Option } from './option';
import { QuestionElement } from './question-element';
import { SessionId } from './session';
import { UUID } from './uuid';
import { Vowel, VowelId } from './vowel';
import { ISODate } from './iso-date';

/** Represents a question that has not yet been answered. */
interface UnansweredQuestion {
  /** The unique identifier of the selected answer vowel. */
  selectedAnswer: undefined;
  /** Indicates that the question has not been answered. */
  answered: false;
  /** The date and time when the question was answered, if applicable. */
  answeredDate?: undefined;
}

/** Represents a question that has been answered. */
interface AnsweredQuestion {
  /** The unique identifier of the selected answer vowel. */
  selectedAnswer: VowelId;
  /** Indicates that the question has been answered. */
  answered: true;
  /** The date and time when the question was answered. */
  answeredDate: ISODate;
}

/** The unique identifier of a question. */
export type QuestionId = Brand<`question-${UUID}`, 'question-id'>;

/** Represents a question that includes sound. */
interface QuestionWithSound {
  /** The index of the sound to use for this question vowel. */
  soundIndex: number;
  /** The type of question being asked. */
  type: QuestionElement.Sound;
}

/** Represents a question that includes sound. */
interface QuestionWithoutSound {
  /** The index of the sound to use for this question vowel. */
  soundIndex?: undefined;
  /** The type of question being asked. */
  type: QuestionElement.Letter | QuestionElement.Name;
}

/** The base properties of a question within a quiz session. */
interface QuestionBase {
  /** The unique identifier of this question. */
  id: QuestionId;
  /** The unique identifier of the session this question belongs to. */
  sessionId: SessionId;
  vowel: Vowel;
  /** The index of the question within the session. */
  index: number;
  /** The available answer options for this question. */
  options: Record<number | string, Option>;
}

/** A question within a quiz session. */
export type Question = QuestionBase &
  (AnsweredQuestion | UnansweredQuestion) &
  (QuestionWithSound | QuestionWithoutSound);
