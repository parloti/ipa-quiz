interface IpaSoundEntry {
  chars?: string;
  codepoints?: number[];
  file: string;
  stem: string;

  /**
   * URL relative to the app base href (works on GitHub Pages)
   * Example: `sounds/ipa/jill_house/0251.mp3`.
   */
  url: string;
  /** When multiple recordings exist for the same symbol (e.g. `0325_2.mp3`). */
  variant?: number;
}

interface IpaSoundManifest {
  count: number;
  files: IpaSoundEntry[];
  generatedAt: string;
  path: string;
  source: string;
  version: 1;
}

export type { IpaSoundEntry, IpaSoundManifest };
