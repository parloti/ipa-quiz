import type { Brand } from 'ts-brand';

import type { Letter } from './letter';
import type { PhonemeSound } from './phoneme-sound';

/** Represents a Unicode character associated with a vowel. */
interface Unicode {
  /** The Unicode code point of the character. */
  code: string;
  /** The official Unicode name of the character. */
  name: string;
}

/** Represents a vowel transferred over APIs or persisted payloads. */
type VowelDTO = VowelEntity;

/** Represents a vowel stored in NgRx state. */
interface VowelEntity {
  /** The unique identifier of this vowel. */
  id: VowelId;
  /** The letter representation of the vowel. */
  letter: Letter;

  /**
   * The descriptive name of the vowel.
   * Convention: "Constriction Placement (Shape)"
   * example: "Close front unrounded", "Mid central", "Open back rounded"
   * Some vowels do not have a shape descriptor (e.g., "Mid central").
   * In such cases, the shape part is omitted.
   * This naming convention helps in clearly identifying vowels based on their articulatory features.
   * Contriction: The degree of constriction in the vocal tract (Close, Near-close, Close-mid, Mid, Open-mid, Near-open, Open).
   * Placement: The position of the tongue during the articulation of the vowel (Front, Near-front, Central, Near-back, Back).
   * Shape: The rounding of the lips during the articulation of the vowel (Rounded, Unrounded).
   */
  name: string;

  /** The phoneme sounds associated with this vowel, if any. */
  sounds?: PhonemeSound[];

  /** The Unicode characters associated with this vowel. */
  symbols: Unicode[];
}

/** The unique identifier of a vowel. */
type VowelId = Brand<string, 'vowel-id'>;

/** Represents a vowel used in the UI layer. */
class VowelModel {
  public readonly id: VowelId;

  public readonly letter: Letter;

  public readonly name: string;

  public readonly sounds: PhonemeSound[] | undefined;

  public readonly symbols: Unicode[];

  public constructor(entity: VowelEntity) {
    this.letter = entity.letter;
    this.name = entity.name;
    this.symbols = entity.symbols;
    this.id = entity.id;
    this.sounds = entity.sounds;
  }
}

export type { VowelDTO, VowelEntity, VowelId };
export { VowelModel };
