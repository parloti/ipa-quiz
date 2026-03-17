interface GlobalSoundsManifest {
  generatedAt: string;
  sources: GlobalSourceIndex[];
  version: 1;
}

interface GlobalSourceIndex {
  logoUrl?: string;
  sourceId: string;
  /** Optional provider title for display. */
  title?: string;
  voices: GlobalVoiceIndex[];
}

interface GlobalVoiceIndex {
  /** Optional author or attribution for the voice. */
  author?: string;
  count: number;
  manifestUrl: string;
  path: string;
  voiceId: string;
}

interface LogoResult {
  logoUrl: string;
  sourceId: string;
}

interface ManifestFileEntry {
  chars?: string;
  codepoints?: number[];
  file: string;
  stem: string;
  url: string;
  variant?: number;
}

interface SoundVoiceTarget {
  absPath: string;
  publicPath: string;
  sourceId: string;
  voiceId: string;
}

interface VoiceFolderManifest {
  count: number;
  files: ManifestFileEntry[];
  generatedAt: string;
  path: string;
  sourceId: string;
  version: 2;
  voiceId: string;
}

interface WriteResult {
  count: number;
  key: string;
}

const LOGO_EXTENSIONS: readonly string[] = [
  'svg',
  'png',
  'webp',
  'jpg',
  'jpeg',
  'ico',
];

export type {
  GlobalSoundsManifest,
  GlobalSourceIndex,
  GlobalVoiceIndex,
  LogoResult,
  ManifestFileEntry,
  SoundVoiceTarget,
  VoiceFolderManifest,
  WriteResult,
};

export { LOGO_EXTENSIONS };
