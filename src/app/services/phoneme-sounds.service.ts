import type { PhonemeSound } from '@app/models';

import { Injectable as injectable } from '@angular/core';

interface GlobalSoundsManifest {
  generatedAt: string;
  sources: {
    logoUrl?: string;
    sourceId: string;
    title?: string;
    voices: {
      author?: string;
      count: number;
      manifestUrl: string;
      path: string;
      voiceId: string;
    }[];
  }[];
  version: 1;
}

interface VoiceSoundsManifest {
  count: number;
  files: {
    chars?: string;
    codepoints?: number[];
    file: string;
    stem: string;
    url: string;
    variant?: number;
  }[];
  generatedAt: string;
  path: string;
  sourceId: string;
  version: 2;
  voiceId: string;
}

interface SoundMetadataMaps {
  logoBySourceId: Map<string, string>;
  titleBySourceId: Map<string, string>;
  voiceMetaByKey: Map<string, { author: string }>;
}

/**
 * Picks a random item from a list.
 * @template T Item type.
 * @param items Items to pick from.
 * @returns The picked item or void 0 when empty.
 * @example
 * ```typescript
 * const value = pickRandom([1, 2, 3]);
 * ```
 */
function pickRandom<T>(items: readonly T[]): T | undefined {
  if (items.length === 0) {
    return void 0;
  }
  const index = Math.floor(Math.random() * items.length);
  return items[index];
}

/**
 * Converts unicode codepoint strings into characters.
 * @param unicodes Unicode codepoint strings.
 * @returns The decoded string or void 0 if invalid.
 * @example
 * ```typescript
 * const chars = tryUnicodesToChars(['U+0069']);
 * ```
 */
function tryUnicodesToChars(unicodes: readonly string[]): string | undefined {
  const codepoints = unicodes
    .map(text => text.trim())
    .map(text => text.replace(/^u\+?/iu, '').replace(/^0x/iu, ''))
    .map(text => (text.length > 0 ? Number.parseInt(text, 16) : Number.NaN))
    .filter(cp => Number.isFinite(cp));

  if (codepoints.length === 0) {
    return void 0;
  }

  try {
    return String.fromCodePoint(...codepoints);
  } catch {
    return void 0;
  }
}

const buildVoiceReferences = (index: GlobalSoundsManifest): string[] =>
  index.sources.flatMap(source =>
    source.voices.map(voice => voice.manifestUrl),
  );

const buildLogoBySourceId = (
  index: GlobalSoundsManifest,
): Map<string, string> =>
  new Map(
    index.sources.flatMap(source => {
      const { logoUrl, sourceId } = source;
      return logoUrl === void 0 ? [] : [[sourceId, logoUrl] as const];
    }),
  );

const buildTitleBySourceId = (
  index: GlobalSoundsManifest,
): Map<string, string> =>
  new Map(
    index.sources.flatMap(source => {
      const { sourceId, title } = source;
      return title === void 0 ? [] : [[sourceId, title] as const];
    }),
  );

const buildVoiceMetaByKey = (
  index: GlobalSoundsManifest,
): Map<string, { author: string }> =>
  new Map(
    index.sources.flatMap(source => {
      const { sourceId, voices } = source;
      return voices
        .map(voice => {
          const { author, voiceId } = voice;
          if (author === void 0 || author.length === 0) {
            return void 0;
          }
          return [`${sourceId}/${voiceId}`, { author }] as const;
        })
        .filter(
          (entry): entry is [string, { author: string }] => entry !== void 0,
        );
    }),
  );

const buildSoundMetadataMaps = (
  index: GlobalSoundsManifest,
): SoundMetadataMaps => ({
  logoBySourceId: buildLogoBySourceId(index),
  titleBySourceId: buildTitleBySourceId(index),
  voiceMetaByKey: buildVoiceMetaByKey(index),
});

interface PickedSoundInput {
  file: VoiceSoundsManifest['files'][number];
  manifest: VoiceSoundsManifest;
  metadata: SoundMetadataMaps;
}

const buildPickedSound = ({
  file,
  manifest,
  metadata,
}: PickedSoundInput): PickedPhonemeSound => {
  const { sourceId, voiceId } = manifest;
  const logoUrl = metadata.logoBySourceId.get(sourceId);
  const sourceTitle = metadata.titleBySourceId.get(sourceId);
  const voiceMeta = metadata.voiceMetaByKey.get(`${sourceId}/${voiceId}`);

  return {
    sourceId,
    url: file.url,
    voiceId,
    ...(voiceMeta === void 0 ? {} : { author: voiceMeta.author }),
    ...(logoUrl === void 0 ? {} : { logoUrl }),
    ...(sourceTitle === void 0 ? {} : { sourceTitle }),
  };
};

const buildPickedSoundsForManifest = (
  manifest: VoiceSoundsManifest,
  chars: string,
  metadata: SoundMetadataMaps,
): PickedPhonemeSound[] =>
  manifest.files
    .filter(file => file.chars === chars)
    .map(file => buildPickedSound({ file, manifest, metadata }));

@injectable({ providedIn: 'root' })
export class PhonemeSoundsService {
  private indexPromise?: Promise<GlobalSoundsManifest>;

  private readonly voiceManifestPromises = new Map<
    string,
    Promise<VoiceSoundsManifest>
  >();

  private static async fetchJson<T>(relativeUrl: string): Promise<T> {
    const url = new URL(relativeUrl, document.baseURI).toString();
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        `Failed to load sound manifest: ${response.status} ${response.statusText} (${relativeUrl})`,
      );
    }

    return (await response.json()) as T;
  }

  public async listSoundsByChars(chars: string): Promise<PickedPhonemeSound[]> {
    const index = await this.loadIndex();
    const voiceReferences = buildVoiceReferences(index);
    const metadata = buildSoundMetadataMaps(index);
    const manifests = await Promise.all(
      voiceReferences.map(async manifestUrl =>
        this.loadVoiceManifest(manifestUrl),
      ),
    );

    return manifests.flatMap(manifest =>
      buildPickedSoundsForManifest(manifest, chars, metadata),
    );
  }

  public async listSoundsByUnicodes(
    unicodes: readonly string[],
  ): Promise<PickedPhonemeSound[]> {
    const chars = tryUnicodesToChars(unicodes);
    if (chars === void 0 || chars.length === 0) {
      return [];
    }

    return this.listSoundsByChars(chars);
  }

  public async pickSoundByChars(
    chars: string,
  ): Promise<PickedPhonemeSound | undefined> {
    return pickRandom(await this.listSoundsByChars(chars));
  }

  public async pickSoundByUnicodes(
    unicodes: readonly string[],
  ): Promise<PickedPhonemeSound | undefined> {
    return pickRandom(await this.listSoundsByUnicodes(unicodes));
  }

  public async pickSoundUrlByChars(chars: string): Promise<string | undefined> {
    const sound = await this.pickSoundByChars(chars);
    return sound?.url;
  }

  public async pickSoundUrlByUnicodes(
    unicodes: readonly string[],
  ): Promise<string | undefined> {
    const sound = await this.pickSoundByUnicodes(unicodes);
    return sound?.url;
  }

  private async loadIndex(): Promise<GlobalSoundsManifest> {
    this.indexPromise ??= PhonemeSoundsService.fetchJson<GlobalSoundsManifest>(
      'sounds/manifest.json',
    );
    return this.indexPromise;
  }

  private async loadVoiceManifest(
    manifestUrl: string,
  ): Promise<VoiceSoundsManifest> {
    const existing = this.voiceManifestPromises.get(manifestUrl);
    if (existing !== void 0) {
      return existing;
    }

    const created =
      PhonemeSoundsService.fetchJson<VoiceSoundsManifest>(manifestUrl);
    this.voiceManifestPromises.set(manifestUrl, created);
    return created;
  }
}

export type PickedPhonemeSound = PhonemeSound;
