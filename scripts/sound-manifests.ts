import fs from 'node:fs/promises';
import path from 'node:path';

import type {
  GlobalSoundsManifest,
  LogoResult,
  SoundVoiceTarget,
  VoiceFolderManifest,
  WriteResult,
} from './sound-manifests.types';

import { toManifestFileEntry } from './sound-manifests.parse';
import { LOGO_EXTENSIONS } from './sound-manifests.types';

/**
 * @param repoRoot
 * @example
 * ```typescript
 * ```
 */
export async function generateSoundManifests(repoRoot: string): Promise<void> {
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
 * @param target
 * @example
 * ```typescript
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
    return undefined;
  }

  const outFile = path.join(target.absPath, 'manifest.json');
  await writeJson(outFile, manifest);
  console.log(
    `Wrote ${target.sourceId}/${target.voiceId} manifest with ${manifest.count} files -> ${outFile}`,
  );

  return { count: manifest.count, key: `${target.sourceId}/${target.voiceId}` };
}

/**
 * @param targets
 * @param counts
 * @param providerLogos
 * @param providerMeta
 * @param voiceMeta
 * @example
 * ```typescript
 * ```
 */
function buildGlobalSoundsManifest(
  targets: readonly SoundVoiceTarget[],
  counts: ReadonlyMap<string, number>,
  providerLogos: ReadonlyMap<string, string>,
  providerMeta: ReadonlyMap<string, { logo?: string; title?: string }>,
  voiceMeta: ReadonlyMap<string, { author?: string }>,
): GlobalSoundsManifest {
  const bySource = new Map<string, SoundVoiceTarget[]>();
  for (const target of targets) {
    const list = bySource.get(target.sourceId) ?? [];
    list.push(target);
    bySource.set(target.sourceId, list);
  }

  const sources = Array.from(bySource.entries())
    .sort(([leftId], [rightId]) => stableSort(leftId, rightId))
    .map(([sourceId, voices]) => ({
      sourceId,
      ...(providerLogos.get(sourceId)
        ? { logoUrl: providerLogos.get(sourceId) }
        : {}),
      ...(providerMeta.get(sourceId)?.logo
        ? { logoUrl: providerMeta.get(sourceId)?.logo }
        : {}),
      ...(providerMeta.get(sourceId)?.title
        ? { title: providerMeta.get(sourceId)?.title }
        : {}),
      voices: voices
        .slice()
        .sort((leftVoice, rightVoice) =>
          stableSort(leftVoice.voiceId, rightVoice.voiceId),
        )
        .map(voice => ({
          count: counts.get(`${sourceId}/${voice.voiceId}`) ?? 0,
          manifestUrl: normalizeUrlPath(voice.publicPath, 'manifest.json'),
          path: voice.publicPath,
          voiceId: voice.voiceId,
          ...(voiceMeta.get(`${sourceId}/${voice.voiceId}`)?.author
            ? { author: voiceMeta.get(`${sourceId}/${voice.voiceId}`)?.author }
            : {}),
        })),
    }));

  return { generatedAt: new Date().toISOString(), sources, version: 1 };
}

/**
 * @param target
 * @example
 * ```typescript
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
 * @param repoRoot
 * @example
 * ```typescript
 * ```
 */
async function discoverProviderLogoUrls(
  repoRoot: string,
): Promise<Map<string, string>> {
  const soundsRootAbsPath = path.join(repoRoot, 'public', 'sounds');
  const sources = await listImmediateDirectories(soundsRootAbsPath);
  const results: (LogoResult | undefined)[] = await Promise.all(
    sources.map(async sourceId => {
      const logoUrl = await findProviderLogoUrl(soundsRootAbsPath, sourceId);
      return logoUrl ? { logoUrl, sourceId } : undefined;
    }),
  );

  const logoMap = new Map<string, string>();
  for (const result of results) {
    if (result) {
      logoMap.set(result.sourceId, result.logoUrl);
    }
  }
  return logoMap;
}

/**
 * @param repoRoot
 * @example
 * ```typescript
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
      return meta ? { meta, sourceId } : undefined;
    }),
  );

  const map = new Map<string, { logo?: string; title?: string }>();
  for (const r of results) {
    if (r) {
      map.set(r.sourceId, r.meta);
    }
  }
  return map;
}

/**
 * @param repoRoot
 * @example
 * ```typescript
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
 * @param soundsRootAbsPath
 * @param sourceId
 * @example
 * ```typescript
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
 * @param repoRoot
 * @example
 * ```typescript
 * ```
 */
async function discoverVoiceMeta(
  repoRoot: string,
): Promise<Map<string, { author?: string }>> {
  const soundsRootAbsPath = path.join(repoRoot, 'public', 'sounds');
  const sources = await listImmediateDirectories(soundsRootAbsPath);
  const entries: (undefined | { key: string; meta: { author?: string } })[] =
    [];

  for (const sourceId of sources) {
    const voiceIds = await listImmediateDirectories(
      path.join(soundsRootAbsPath, sourceId),
    );
    for (const voiceId of voiceIds) {
      const meta = await readVoiceMeta(soundsRootAbsPath, sourceId, voiceId);
      if (meta) {
        entries.push({ key: `${sourceId}/${voiceId}`, meta });
      }
    }
    // Also check for a default voice meta at the source root (support a few filenames)
    const defaultCandidates = [
      'voice.meta.json',
      'default.meta.json',
      'meta.voice.json',
    ];
    for (const fname of defaultCandidates) {
      const candidate = path.join(soundsRootAbsPath, sourceId, fname);
      try {
        const contents = await fs.readFile(candidate, 'utf8');
        const parsed = JSON.parse(contents) as {
          author?: string;
        };
        entries.push({
          key: `${sourceId}/default`,
          meta: { author: parsed.author },
        });
        break;
      } catch {
        // ignore
      }
    }
  }

  const map = new Map<string, { author?: string }>();
  for (const e of entries) {
    if (e) {
      map.set(e.key, e.meta);
    }
  }
  return map;
}

/**
 * @param absolutePath
 * @example
 * ```typescript
 * ```
 */
async function fileExists(absolutePath: string): Promise<boolean> {
  try {
    await fs.stat(absolutePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * @param soundsRootAbsPath
 * @param sourceId
 * @example
 * ```typescript
 * ```
 */
async function findProviderLogoUrl(
  soundsRootAbsPath: string,
  sourceId: string,
): Promise<string | undefined> {
  for (const extension of LOGO_EXTENSIONS) {
    const fileName = `logo.${extension}`;
    const candidateAbsPath = path.join(soundsRootAbsPath, sourceId, fileName);
    if (await fileExists(candidateAbsPath)) {
      return normalizeUrlPath('sounds', sourceId, fileName);
    }
  }
  return undefined;
}

/**
 * @param absPath
 * @example
 * ```typescript
 * ```
 */
async function hasMp3Files(absPath: string): Promise<boolean> {
  const dirents = await fs.readdir(absPath, { withFileTypes: true });
  return dirents.some(
    dirent => dirent.isFile() && dirent.name.toLowerCase().endsWith('.mp3'), // TODO: Add support for other formats.
  );
}

/**
 * @param absPath
 * @example
 * ```typescript
 * ```
 */
async function listImmediateDirectories(absPath: string): Promise<string[]> {
  const dirents = await fs.readdir(absPath, { withFileTypes: true });
  return dirents
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name)
    .sort(stableSort);
}

/**
 * @param absPath
 * @example
 * ```typescript
 * ```
 */
async function listMp3Files(absPath: string): Promise<string[]> {
  const dirents = await fs.readdir(absPath, { withFileTypes: true });
  return dirents
    .filter(
      dirent => dirent.isFile() && dirent.name.toLowerCase().endsWith('.mp3'),
    )
    .map(dirent => dirent.name)
    .sort(stableSort);
}

/**
 * @param parts
 * @example
 * ```typescript
 * ```
 */
function normalizeUrlPath(...parts: string[]): string {
  return parts.join('/').replaceAll('\\', '/');
}

/**
 * @param soundsRootAbsPath
 * @param sourceId
 * @example
 * ```typescript
 * ```
 */
async function readProviderMeta(
  soundsRootAbsPath: string,
  sourceId: string,
): Promise<undefined | { logo?: string; title?: string }> {
  const candidate = path.join(soundsRootAbsPath, sourceId, 'meta.json');
  try {
    const contents = await fs.readFile(candidate, 'utf8');
    const parsed = JSON.parse(contents) as {
      logo?: string;
      logoUrl?: string;
      title?: string;
    };
    // Accept either `logo` (file name/path) or `logoUrl` (public path)
    const logo = parsed.logoUrl ?? parsed.logo;
    return { logo, title: parsed.title };
  } catch {
    return undefined;
  }
}

/**
 * @param soundsRootAbsPath
 * @param sourceId
 * @param voiceId
 * @example
 * ```typescript
 * ```
 */
async function readVoiceMeta(
  soundsRootAbsPath: string,
  sourceId: string,
  voiceId: string,
): Promise<undefined | { author?: string }> {
  const candidate = path.join(
    soundsRootAbsPath,
    sourceId,
    voiceId,
    'meta.json',
  );
  try {
    const contents = await fs.readFile(candidate, 'utf8');
    const parsed = JSON.parse(contents) as { author?: string };
    return { author: parsed.author };
  } catch {
    return undefined;
  }
}

/**
 * @param left
 * @param right
 * @example
 * ```typescript
 * ```
 */
function stableSort(left: string, right: string): number {
  return left.localeCompare(right, 'en', {
    numeric: true,
    sensitivity: 'base',
  });
}

/**
 * @param results
 * @example
 * ```typescript
 * ```
 */
function toCountsMap(
  results: (undefined | WriteResult)[],
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const result of results) {
    if (result) {
      counts.set(result.key, result.count);
    }
  }
  return counts;
}

/**
 * @param args
 * @param args.counts
 * @param args.providerLogos
 * @param args.providerMeta
 * @param args.repoRoot
 * @param args.targets
 * @param args.voiceMeta
 * @example
 * ```typescript
 * ```
 */
async function writeGlobalManifest(args: {
  counts: ReadonlyMap<string, number>;
  providerLogos: ReadonlyMap<string, string>;
  providerMeta: ReadonlyMap<string, { logo?: string; title?: string }>;
  repoRoot: string;
  targets: readonly SoundVoiceTarget[];
  voiceMeta: ReadonlyMap<string, { author?: string }>;
}): Promise<void> {
  const globalManifest = buildGlobalSoundsManifest(
    args.targets,
    args.counts,
    args.providerLogos,
    args.providerMeta,
    args.voiceMeta,
  );
  const globalOutFile = path.join(
    args.repoRoot,
    'public',
    'sounds',
    'manifest.json',
  );
  await writeJson(globalOutFile, globalManifest);
  console.log(
    `Wrote global sounds manifest with ${globalManifest.sources.length} sources -> ${globalOutFile}`,
  );
}

/**
 * @param filePath
 * @param data
 * @example
 * ```typescript
 * ```
 */
async function writeJson(filePath: string, data: unknown): Promise<void> {
  await fs.writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}
