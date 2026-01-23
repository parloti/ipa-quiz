import { Brand } from 'ts-brand';
import { Letter } from './letter';
import { type PhonemeSound } from './phoneme-sound';
import { QuestionElement } from './question-element';
import { UUID } from './uuid';
import { VowelId } from './vowel';

/** The unique identifier of an option. */
export type OptionId = Brand<`option-${UUID}`, 'option-id'>;

interface OptionBase {
  /** The unique identifier of this option. */
  id: OptionId;
  /** The unique identifier of the vowel associated with this option. */
  vowelId: VowelId;
  /** The letter representation of the vowel. */
  letter: Letter;
  /** The descriptive name of the vowel. */
  name: string;
  /** The phoneme sounds associated with this option, if any. */
  sounds?: PhonemeSound[];
}

/** An answer option for a question that includes sound. */
interface OptionWithSound extends OptionBase {
  /** The type of question element for this option. */
  type: QuestionElement.Sound;
  /** The index of the sound to use for this option. */
  soundIndex: number;
}

/** An answer option for a question that does not include sound. */
interface OptionWithoutSound extends OptionBase {
  /** The type of question element for this option. */
  type: QuestionElement.Letter | QuestionElement.Name;
  /** The index of the sound to use for this option, if applicable. */
  soundIndex?: undefined;
}

/** An answer option for a question. */
export type Option = OptionWithSound | OptionWithoutSound;
