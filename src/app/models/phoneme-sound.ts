/** Represents a phoneme sound with associated metadata */
export interface PhonemeSound {
  /** URL of the phoneme sound file */
  url: string;
  /** Source (provider) id */
  sourceId: string;
  /** Voice id from the provider */
  voiceId: string;
  /** Optional provider logo URL */
  logoUrl?: string;
  /** Optional provider title */
  sourceTitle?: string;
  /** Optional voice author/attribution */
  author?: string;
}
