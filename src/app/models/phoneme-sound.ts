/** Represents a phoneme sound with associated metadata. */
interface PhonemeSound {
  /** Optional voice author/attribution. */
  author?: string;
  /** Optional provider logo URL. */
  logoUrl?: string;
  /** Source (provider) id. */
  sourceId: string;
  /** Optional provider title. */
  sourceTitle?: string;
  /** URL of the phoneme sound file. */
  url: string;
  /** Voice id from the provider. */
  voiceId: string;
}

export type { PhonemeSound };
