export interface GlobalSoundsManifest {
  generatedAt: string;
  sources: GlobalSourceIndex[];
  version: 1;
}

export interface GlobalSourceIndex {
  logoUrl?: string;
  sourceId: string;
  /** Optional provider title for display */
  title?: string;
  voices: GlobalVoiceIndex[];
}

export interface GlobalVoiceIndex {
  /** Optional author or attribution for the voice */
  author?: string;
  count: number;
  manifestUrl: string;
  path: string;
  voiceId: string;
}

export interface LogoResult {
  logoUrl: string;
  sourceId: string;
}

export interface ManifestFileEntry {
  chars?: string;
  codepoints?: number[];
  file: string;
  stem: string;
  url: string;
  variant?: number;
}

export interface SoundVoiceTarget {
  absPath: string;
  publicPath: string;
  sourceId: string;
  voiceId: string;
}

export interface VoiceFolderManifest {
  count: number;
  files: ManifestFileEntry[];
  generatedAt: string;
  path: string;
  sourceId: string;
  version: 2;
  voiceId: string;
}
export interface WriteResult {
  count: number;
  key: string;
}

export const LOGO_EXTENSIONS: readonly string[] = [
  'svg',
  'png',
  'webp',
  'jpg',
  'jpeg',
  'ico',
];
