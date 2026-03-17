import type { Brand } from 'ts-brand';

import type { Letter } from './letter';
import type { PhonemeSound } from './phoneme-sound';
import type { QuestionElement } from './question-element';
import type { UUID } from './uuid';
import type { VowelId } from './vowel';

/** An answer option for a question. */
type Option = OptionWithoutSound | OptionWithSound;

interface OptionBase {
  /** The unique identifier of this option. */
  id: OptionId;
  /** The letter representation of the vowel. */
  letter: Letter;
  /** The descriptive name of the vowel. */
  name: string;
  /** The phoneme sounds associated with this option, if any. */
  sounds?: PhonemeSound[];
  /** The unique identifier of the vowel associated with this option. */
  vowelId: VowelId;
}

/** The unique identifier of an option. */
type OptionId = Brand<`option-${UUID}`, 'option-id'>;

/** An answer option for a question that does not include sound. */
interface OptionWithoutSound extends OptionBase {
  /** The index of the sound to use for this option, if applicable. */
  soundIndex?: undefined;
  /** The type of question element for this option. */
  type: QuestionElement.Letter | QuestionElement.Name;
}

/** An answer option for a question that includes sound. */
interface OptionWithSound extends OptionBase {
  /** The index of the sound to use for this option. */
  soundIndex: number;
  /** The type of question element for this option. */
  type: QuestionElement.Sound;
}

export type { Option, OptionId };
