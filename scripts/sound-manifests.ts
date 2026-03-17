import path from 'node:path';

import type {
  GlobalSoundsManifest,
  SoundVoiceTarget,
  VoiceFolderManifest,
  WriteResult,
} from './sound-manifests.types';

import {
  discoverProviderLogoUrls,
  discoverProviderMeta,
  discoverSoundVoiceTargets,
  discoverVoiceMeta,
} from './sound-manifests.discovery';
import {
  listMp3Files,
  normalizeUrlPath,
  stableSort,
  writeJson,
} from './sound-manifests.helpers';
import { toManifestFileEntry } from './sound-manifests.parse';

interface BuildManifestOptions {
  counts: ReadonlyMap<string, number>;
  providerLogos: ReadonlyMap<string, string>;
  providerMeta: ReadonlyMap<string, { logo?: string; title?: string }>;
  voiceMeta: ReadonlyMap<string, { author?: string }>;
}

/**
 * Builds and writes a voice folder manifest for a single target.
 * @param target The voice target to build a manifest for.
 * @returns The write result, or void 0 if the target has no files.
 * @example
 * ```typescript
 * await buildAndWriteVoiceManifest(target);
 * ```
 */
async function buildAndWriteVoiceManifest(
  target: SoundVoiceTarget,
): Promise<undefined | WriteResult> {
  const manifest = await buildVoiceFolderManifest(target);
  if (manifest.count === 0) {
    console.warn(
      `Skipping empty voice: ${target.sourceId}/${target.voiceId} (${target.absPath})`,
    );
    return void 0;
  }

  const outFile = path.join(target.absPath, 'manifest.json');
  await writeJson(outFile, manifest);
  console.log(
    `Wrote ${target.sourceId}/${target.voiceId} manifest with ${manifest.count} files -> ${outFile}`,
  );

  return { count: manifest.count, key: `${target.sourceId}/${target.voiceId}` };
}

/**
 * Builds the global sounds manifest from discovered data.
 * @param targets The complete list of voice targets.
 * @param options Aggregated metadata and counts for building the manifest.
 * @returns The global sounds manifest object.
 * @example
 * ```typescript
 * buildGlobalSoundsManifest(targets, options);
 * ```
 */
function buildGlobalSoundsManifest(
  targets: readonly SoundVoiceTarget[],
  options: BuildManifestOptions,
): GlobalSoundsManifest {
  const bySource = new Map<string, SoundVoiceTarget[]>();
  for (const target of targets) {
    const list = bySource.get(target.sourceId) ?? [];
    list.push(target);
    bySource.set(target.sourceId, list);
  }

  const sources = [...bySource.entries()]
    .toSorted(([leftId], [rightId]) => stableSort(leftId, rightId))
    .map(([sourceId, voices]) => buildSourceEntry(sourceId, voices, options));

  return { generatedAt: new Date().toISOString(), sources, version: 1 };
}

/**
 * Builds a single source entry for the global manifest.
 * @param sourceId The source identifier.
 * @param voices The voice targets belonging to this source.
 * @param options Aggregated metadata and counts.
 * @returns A formatted source entry for the manifest.
 * @example
 * ```typescript
 * buildSourceEntry('ipa', voices, options);
 * ```
 */
function buildSourceEntry(
  sourceId: string,
  voices: SoundVoiceTarget[],
  options: BuildManifestOptions,
): GlobalSoundsManifest['sources'][number] {
  const meta = options.providerMeta.get(sourceId);
  const logoUrl = meta?.logo ?? options.providerLogos.get(sourceId);

  return {
    sourceId,
    ...(logoUrl === void 0 ? {} : { logoUrl }),
    ...(meta?.title === void 0 ? {} : { title: meta.title }),
    voices: [...voices]
      .toSorted((leftVoice, rightVoice) =>
        stableSort(leftVoice.voiceId, rightVoice.voiceId),
      )
      .map(voice => {
        const voiceKey = `${sourceId}/${voice.voiceId}`;
        const author = options.voiceMeta.get(voiceKey)?.author;
        return {
          count: options.counts.get(voiceKey) ?? 0,
          manifestUrl: normalizeUrlPath(voice.publicPath, 'manifest.json'),
          path: voice.publicPath,
          voiceId: voice.voiceId,
          ...(author === void 0 ? {} : { author }),
        };
      }),
  };
}

/**
 * Builds a voice folder manifest listing all mp3 files in the directory.
 * @param target The voice target containing path and identifier info.
 * @returns An object containing file entries, counts, and source metadata.
 * @example
 * ```typescript
 * await buildVoiceFolderManifest(target);
 * ```
 */
async function buildVoiceFolderManifest(
  target: SoundVoiceTarget,
): Promise<VoiceFolderManifest> {
  const mp3Files = await listMp3Files(target.absPath);
  const files = mp3Files.map(file => toManifestFileEntry(target, file));

  return {
    count: files.length,
    files,
    generatedAt: new Date().toISOString(),
    path: target.publicPath,
    sourceId: target.sourceId,
    version: 2,
    voiceId: target.voiceId,
  };
}

/**
 * Generates sound manifests for all discovered voice targets.
 * @param repoRoot The repository root directory path.
 * @example
 * ```typescript
 * await generateSoundManifests('/path/to/repo');
 * ```
 */
async function generateSoundManifests(repoRoot: string): Promise<void> {
  const targets = await discoverSoundVoiceTargets(repoRoot);
  const providerLogos = await discoverProviderLogoUrls(repoRoot);
  const providerMeta = await discoverProviderMeta(repoRoot);
  const voiceMeta = await discoverVoiceMeta(repoRoot);
  const writeResults = await Promise.all(
    targets.map(async target => buildAndWriteVoiceManifest(target)),
  );
  const counts = toCountsMap(writeResults);
  await writeGlobalManifest({
    counts,
    providerLogos,
    providerMeta,
    repoRoot,
    targets,
    voiceMeta,
  });
}

/**
 * Converts an array of write results into a counts map.
 * @param results The write results to aggregate.
 * @returns A map of voice keys to their file counts.
 * @example
 * ```typescript
 * toCountsMap(results);
 * ```
 */
function toCountsMap(
  results: (undefined | WriteResult)[],
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const result of results) {
    if (result !== void 0) {
      counts.set(result.key, result.count);
    }
  }
  return counts;
}

/**
 * Writes the global sounds manifest to disk.
 * @param arguments_ The aggregated data for building the global manifest.
 * @param arguments_.counts Map of voice keys to file counts.
 * @param arguments_.providerLogos Map of source IDs to logo URLs.
 * @param arguments_.providerMeta Map of source IDs to provider metadata.
 * @param arguments_.repoRoot The repository root directory path.
 * @param arguments_.targets The complete list of voice targets.
 * @param arguments_.voiceMeta Map of voice keys to voice metadata.
 * @example
 * ```typescript
 * await writeGlobalManifest({ counts, providerLogos, providerMeta, repoRoot, targets, voiceMeta });
 * ```
 */
async function writeGlobalManifest(arguments_: {
  counts: ReadonlyMap<string, number>;
  providerLogos: ReadonlyMap<string, string>;
  providerMeta: ReadonlyMap<string, { logo?: string; title?: string }>;
  repoRoot: string;
  targets: readonly SoundVoiceTarget[];
  voiceMeta: ReadonlyMap<string, { author?: string }>;
}): Promise<void> {
  const globalManifest = buildGlobalSoundsManifest(arguments_.targets, {
    counts: arguments_.counts,
    providerLogos: arguments_.providerLogos,
    providerMeta: arguments_.providerMeta,
    voiceMeta: arguments_.voiceMeta,
  });
  const globalOutFile = path.join(
    arguments_.repoRoot,
    'public',
    'sounds',
    'manifest.json',
  );
  await writeJson(globalOutFile, globalManifest);
  console.log(
    `Wrote global sounds manifest with ${globalManifest.sources.length} sources -> ${globalOutFile}`,
  );
}

export { generateSoundManifests };
