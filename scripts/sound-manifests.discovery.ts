/* eslint-disable max-lines, jsdoc/require-example, perfectionist/sort-modules -- Sound manifest discovery is a single workflow module with grouped IO helpers. */
import fs from 'node:fs/promises';
import path from 'node:path';

import type { SoundVoiceTarget } from './sound-manifests.types';

import {
  fileExists,
  hasMp3Files,
  listImmediateDirectories,
  normalizeUrlPath,
} from './sound-manifests.helpers';
import { LOGO_EXTENSIONS } from './sound-manifests.types';

interface ProviderMetaInput {
  logo?: string;
  logoUrl?: string;
  title?: string;
}

/**
 * Converts an optional author into metadata only when present.
 * @param author The parsed author value.
 * @returns Provider metadata with no undefined fields.
 */
function toAuthorMeta(author: string | undefined): { author?: string } {
  return author === void 0 ? {} : { author };
}

/**
 * Parses a JSON file from disk while preserving buffer-based reads for lint rules.
 * @template T The expected JSON payload shape.
 * @param filePath The file to read.
 * @returns The parsed JSON payload, or void 0 when unavailable.
 */
async function tryReadJsonFile<T>(filePath: string): Promise<T | undefined> {
  try {
    const fileContents = await fs.readFile(filePath);
    return JSON.parse(fileContents.toString('utf8')) as T;
  } catch {
    return void 0;
  }
}

/**
 * Collects voice metadata entries for a single source directory.
 * @param soundsRootAbsPath The absolute path to the sounds directory.
 * @param sourceId The source identifier to collect entries for.
 * @returns An array of key-meta pairs for voice entries.
 * @example
 * ```typescript
 * await collectVoiceEntriesForSource('/sounds', 'ipa');
 * ```
 */
async function collectVoiceEntriesForSource(
  soundsRootAbsPath: string,
  sourceId: string,
): Promise<{ key: string; meta: { author?: string } }[]> {
  const entries: { key: string; meta: { author?: string } }[] = [];
  const voiceIds = await listImmediateDirectories(
    path.join(soundsRootAbsPath, sourceId),
  );

  const voiceResults = await Promise.all(
    voiceIds.map(async voiceId => {
      const metaPath = path.join(
        soundsRootAbsPath,
        sourceId,
        voiceId,
        'meta.json',
      );
      const metadata = await tryReadJsonFile<{ author?: string }>(metaPath);
      if (metadata === void 0) {
        return void 0;
      }

      return {
        key: `${sourceId}/${voiceId}`,
        meta: toAuthorMeta(metadata.author),
      };
    }),
  );
  for (const result of voiceResults) {
    if (result !== void 0) {
      entries.push(result);
    }
  }

  const defaultMeta = await findDefaultVoiceMeta(soundsRootAbsPath, sourceId);
  if (defaultMeta !== void 0) {
    entries.push({ key: `${sourceId}/default`, meta: defaultMeta });
  }

  return entries;
}

/**
 * Converts provider metadata to an object without undefined properties.
 * @param parsed The parsed provider metadata.
 * @returns Provider metadata with resolved logo preference.
 */
function toProviderMeta(parsed: ProviderMetaInput): {
  logo?: string;
  title?: string;
} {
  const logo = parsed.logoUrl ?? parsed.logo;

  return {
    ...(logo === void 0 ? {} : { logo }),
    ...(parsed.title === void 0 ? {} : { title: parsed.title }),
  };
}

/**
 * Discovers logo URLs for all sound providers.
 * @param repoRoot The repository root path.
 * @returns A map of source IDs to their logo URLs.
 * @example
 * ```typescript
 * await discoverProviderLogoUrls('/repo');
 * ```
 */
async function discoverProviderLogoUrls(
  repoRoot: string,
): Promise<Map<string, string>> {
  const soundsRootAbsPath = path.join(repoRoot, 'public', 'sounds');
  const sources = await listImmediateDirectories(soundsRootAbsPath);
  const results = await Promise.all(
    sources.map(async sourceId => {
      const candidates = LOGO_EXTENSIONS.map(extension => ({
        exists: fileExists(
          path.join(soundsRootAbsPath, sourceId, `logo.${extension}`),
        ),
        url: normalizeUrlPath('sounds', sourceId, `logo.${extension}`),
      }));
      const checked = await Promise.all(
        candidates.map(async candidate => ({
          exists: await candidate.exists,
          url: candidate.url,
        })),
      );
      const logoUrl = checked.find(result => result.exists)?.url;
      return logoUrl === void 0 ? void 0 : { logoUrl, sourceId };
    }),
  );

  const logoMap = new Map<string, string>();
  for (const result of results) {
    if (result !== void 0) {
      logoMap.set(result.sourceId, result.logoUrl);
    }
  }
  return logoMap;
}

/**
 * Discovers metadata for all sound providers.
 * @param repoRoot The repository root path.
 * @returns A map of source IDs to their metadata.
 * @example
 * ```typescript
 * await discoverProviderMeta('/repo');
 * ```
 */
async function discoverProviderMeta(
  repoRoot: string,
): Promise<Map<string, { logo?: string; title?: string }>> {
  const soundsRootAbsPath = path.join(repoRoot, 'public', 'sounds');
  const sources = await listImmediateDirectories(soundsRootAbsPath);
  const results = await Promise.all(
    sources.map(async sourceId => {
      const meta = await readProviderMeta(soundsRootAbsPath, sourceId);
      return meta === void 0 ? void 0 : { meta, sourceId };
    }),
  );

  const map = new Map<string, { logo?: string; title?: string }>();
  for (const result of results) {
    if (result !== void 0) {
      map.set(result.sourceId, result.meta);
    }
  }
  return map;
}

/**
 * Discovers all sound voice targets under the repository.
 * @param repoRoot The repository root path.
 * @returns An array of discovered voice targets.
 * @example
 * ```typescript
 * await discoverSoundVoiceTargets('/repo');
 * ```
 */
async function discoverSoundVoiceTargets(
  repoRoot: string,
): Promise<SoundVoiceTarget[]> {
  const soundsRootAbsPath = path.join(repoRoot, 'public', 'sounds');
  const sources = await listImmediateDirectories(soundsRootAbsPath);
  const perSourceTargets = await Promise.all(
    sources.map(async sourceId =>
      discoverTargetsForSource(soundsRootAbsPath, sourceId),
    ),
  );
  return perSourceTargets.flat();
}

/**
 * Discovers voice targets for a single sound source.
 * @param soundsRootAbsPath The absolute path to the sounds directory.
 * @param sourceId The source identifier to discover targets for.
 * @returns An array of voice targets for the given source.
 * @example
 * ```typescript
 * await discoverTargetsForSource('/sounds', 'ipa');
 * ```
 */
async function discoverTargetsForSource(
  soundsRootAbsPath: string,
  sourceId: string,
): Promise<SoundVoiceTarget[]> {
  const sourceAbsPath = path.join(soundsRootAbsPath, sourceId);
  const sourcePublicPath = normalizeUrlPath('sounds', sourceId);
  const voiceIds = await listImmediateDirectories(sourceAbsPath);
  const voiceTargets: SoundVoiceTarget[] = voiceIds.map(voiceId => ({
    absPath: path.join(sourceAbsPath, voiceId),
    publicPath: normalizeUrlPath(sourcePublicPath, voiceId),
    sourceId,
    voiceId,
  }));

  if (!(await hasMp3Files(sourceAbsPath))) {
    return voiceTargets;
  }

  return [
    {
      absPath: sourceAbsPath,
      publicPath: sourcePublicPath,
      sourceId,
      voiceId: 'default',
    },
    ...voiceTargets,
  ];
}

/**
 * Discovers voice-level metadata across all sources and voices.
 * @param repoRoot The repository root path.
 * @returns A map of source/voice keys to their metadata.
 * @example
 * ```typescript
 * await discoverVoiceMeta('/repo');
 * ```
 */
async function discoverVoiceMeta(
  repoRoot: string,
): Promise<Map<string, { author?: string }>> {
  const soundsRootAbsPath = path.join(repoRoot, 'public', 'sounds');
  const sources = await listImmediateDirectories(soundsRootAbsPath);

  const allEntries = await Promise.all(
    sources.map(async sourceId =>
      collectVoiceEntriesForSource(soundsRootAbsPath, sourceId),
    ),
  );

  const map = new Map<string, { author?: string }>();
  for (const entries of allEntries) {
    for (const entry of entries) {
      map.set(entry.key, entry.meta);
    }
  }
  return map;
}

/**
 * Reads default voice metadata by trying known candidate filenames in parallel.
 * @param soundsRootAbsPath The absolute path to the sounds directory.
 * @param sourceId The source identifier to read metadata for.
 * @returns The first matching metadata, or void 0 if none found.
 * @example
 * ```typescript
 * await findDefaultVoiceMeta('/sounds', 'wikipedia');
 * ```
 */
async function findDefaultVoiceMeta(
  soundsRootAbsPath: string,
  sourceId: string,
): Promise<undefined | { author?: string }> {
  const candidates = [
    'voice.meta.json',
    'default.meta.json',
    'meta.voice.json',
  ];
  const results = await Promise.all(
    candidates.map(async fname => {
      const metadata = await tryReadJsonFile<{ author?: string }>(
        path.join(soundsRootAbsPath, sourceId, fname),
      );
      return metadata === void 0 ? void 0 : toAuthorMeta(metadata.author);
    }),
  );
  return results.find(result => result !== void 0);
}

/**
 * Reads provider-level metadata from a meta.json file.
 * @param soundsRootAbsPath The absolute path to the sounds directory.
 * @param sourceId The source identifier to read metadata for.
 * @returns The parsed metadata, or void 0 if not found.
 * @example
 * ```typescript
 * await readProviderMeta('/sounds', 'ipa');
 * ```
 */
async function readProviderMeta(
  soundsRootAbsPath: string,
  sourceId: string,
): Promise<undefined | { logo?: string; title?: string }> {
  const parsed = await tryReadJsonFile<ProviderMetaInput>(
    path.join(soundsRootAbsPath, sourceId, 'meta.json'),
  );

  if (parsed === void 0) {
    return void 0;
  }

  return toProviderMeta(parsed);
}

export {
  discoverProviderLogoUrls,
  discoverProviderMeta,
  discoverSoundVoiceTargets,
  discoverVoiceMeta,
};
