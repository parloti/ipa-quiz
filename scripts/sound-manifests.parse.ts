import type {
  ManifestFileEntry,
  SoundVoiceTarget,
} from './sound-manifests.types';

/**
 * Joins URL path segments, normalizing backslashes.
 * @param parts The path segments to join.
 * @returns A normalized URL path string.
 * @example
 * ```typescript
 * normalizeUrlPath('sounds/ipa', 'file.mp3');
 * ```
 */
function normalizeUrlPath(...parts: string[]): string {
  return parts.join('/').replaceAll('\\', '/');
}

/**
 * Parses a file stem into codepoints, characters, and variant index.
 * @param stem The file stem to parse (filename without extension).
 * @returns An object containing codepoints, optional chars, and optional variant.
 * @example
 * ```typescript
 * parseStem('U0251_v2');
 * ```
 */
function parseStem(stem: string): {
  chars?: string;
  codepoints: number[];
  variant?: number;
} {
  const vSuffixMatch = /^(?<base>.*?)[_-]v(?<idx>\d+)$/iu.exec(stem);
  const numericSuffixMatch = /^(?<base>.*)_(?<idx>\d+)$/u.exec(stem);

  const baseStem =
    vSuffixMatch?.groups?.['base'] ??
    numericSuffixMatch?.groups?.['base'] ??
    stem;
  const variantText =
    vSuffixMatch?.groups?.['idx'] ?? numericSuffixMatch?.groups?.['idx'];
  const variant =
    variantText === void 0 ? void 0 : tryParseVariantIndex(variantText);

  const isExplicitUnicode = /^U[\dA-Fa-f]{4,6}(?:\+U[\dA-Fa-f]{4,6})*$/u.test(
    baseStem,
  );

  const codepoints = isExplicitUnicode
    ? baseStem
        .split('+')
        .map(part => part.replace(/^u/iu, ''))
        .map(part => tryParseHexCodepoint(part))
        .filter((cp): cp is number => cp !== void 0)
    : baseStem
        .split('_')
        .map(part => part.trim())
        .map(part => tryParseHexCodepoint(part))
        .filter((cp): cp is number => cp !== void 0);

  const chars = tryCodepointsToChars(codepoints);
  return {
    codepoints,
    ...(chars === void 0 ? {} : { chars }),
    ...(variant === void 0 ? {} : { variant }),
  };
}

/**
 * Converts a sound file name into a structured manifest entry.
 * @param target The voice target containing path information.
 * @param file The file name to convert.
 * @returns A manifest file entry for the given file.
 * @example
 * ```typescript
 * toManifestFileEntry(target, 'U0251.mp3');
 * ```
 */
function toManifestFileEntry(
  target: SoundVoiceTarget,
  file: string,
): ManifestFileEntry {
  const stem = file.replace(/\.mp3$/iu, '');
  const parsed = parseStem(stem);

  return {
    file,
    stem,
    url: normalizeUrlPath(target.publicPath, file),
    ...(parsed.codepoints.length > 0 ? { codepoints: parsed.codepoints } : {}),
    ...(parsed.chars === void 0 ? {} : { chars: parsed.chars }),
    ...(parsed.variant === void 0 ? {} : { variant: parsed.variant }),
  };
}

/**
 * Converts an array of Unicode codepoints into a string.
 * @param codepoints The codepoints to convert.
 * @returns The resulting string, or void 0 if conversion fails.
 * @example
 * ```typescript
 * tryCodepointsToChars([0x0251]);
 * ```
 */
function tryCodepointsToChars(
  codepoints: readonly number[],
): string | undefined {
  if (codepoints.length === 0) {
    return void 0;
  }

  try {
    return String.fromCodePoint(...codepoints);
  } catch {
    return void 0;
  }
}

/**
 * Attempts to parse a hex string as a Unicode codepoint.
 * @param text The hex text to parse.
 * @returns The parsed codepoint number, or void 0 if invalid.
 * @example
 * ```typescript
 * tryParseHexCodepoint('0251');
 * ```
 */
function tryParseHexCodepoint(text: string): number | undefined {
  const trimmed = text.trim();
  if (!/^[\dA-Fa-f]{4,}$/u.test(trimmed)) {
    return void 0;
  }
  const value = Number.parseInt(trimmed, 16);
  return Number.isFinite(value) ? value : void 0;
}

/**
 * Attempts to parse a string as a variant index number.
 * @param text The text to parse as a variant index.
 * @returns The parsed variant index, or void 0 if invalid.
 * @example
 * ```typescript
 * tryParseVariantIndex('2');
 * ```
 */
function tryParseVariantIndex(text: string): number | undefined {
  if (!/^\d+$/u.test(text)) {
    return void 0;
  }
  const value = Number.parseInt(text, 10);
  return Number.isFinite(value) ? value : void 0;
}

export { toManifestFileEntry };
