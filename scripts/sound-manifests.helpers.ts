import fs from 'node:fs/promises';

/**
 * Checks whether a file exists at the given path.
 * @param absolutePath The absolute file path to check.
 * @returns True if the file exists, false otherwise.
 * @example
 * ```typescript
 * await fileExists('/path/to/file.json');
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
 * Checks whether a directory contains any mp3 files.
 * @param absPath The absolute path of the directory to check.
 * @returns True if the directory contains mp3 files.
 * @example
 * ```typescript
 * await hasMp3Files('/sounds/ipa/voice');
 * ```
 */
async function hasMp3Files(absPath: string): Promise<boolean> {
  const dirents = await fs.readdir(absPath, { withFileTypes: true });
  return dirents.some(
    dirent => dirent.isFile() && dirent.name.toLowerCase().endsWith('.mp3'),
  );
}

/**
 * Lists immediate subdirectory names inside a given directory.
 * @param absPath The absolute path to list directories from.
 * @returns An array of subdirectory names, sorted alphabetically.
 * @example
 * ```typescript
 * await listImmediateDirectories('/sounds/ipa');
 * ```
 */
async function listImmediateDirectories(absPath: string): Promise<string[]> {
  const dirents = await fs.readdir(absPath, { withFileTypes: true });
  return dirents
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name)
    .toSorted((left, right) => stableSort(left, right));
}

/**
 * Lists mp3 files inside a given directory.
 * @param absPath The absolute path to search for mp3 files.
 * @returns An array of mp3 file names, sorted alphabetically.
 * @example
 * ```typescript
 * await listMp3Files('/sounds/ipa/voice');
 * ```
 */
async function listMp3Files(absPath: string): Promise<string[]> {
  const dirents = await fs.readdir(absPath, { withFileTypes: true });
  return dirents
    .filter(
      dirent => dirent.isFile() && dirent.name.toLowerCase().endsWith('.mp3'),
    )
    .map(dirent => dirent.name)
    .toSorted((left, right) => stableSort(left, right));
}

/**
 * Joins URL path segments, normalizing backslashes to forward slashes.
 * @param parts The path segments to join.
 * @returns The joined URL path string.
 * @example
 * ```typescript
 * normalizeUrlPath('sounds', 'ipa', 'file.mp3');
 * ```
 */
function normalizeUrlPath(...parts: string[]): string {
  return parts.join('/').replaceAll('\\', '/');
}

/**
 * Compares two strings for locale-aware alphabetical sorting.
 * @param left The first string to compare.
 * @param right The second string to compare.
 * @returns A negative, zero, or positive number for sorting.
 * @example
 * ```typescript
 * stableSort('alpha', 'beta');
 * ```
 */
function stableSort(left: string, right: string): number {
  return left.localeCompare(right, 'en', {
    numeric: true,
    sensitivity: 'base',
  });
}

/**
 * Writes a JSON object to a file with pretty formatting.
 * @param filePath The file path to write to.
 * @param data The data to serialize as JSON.
 * @example
 * ```typescript
 * await writeJson('/path/to/out.json', { key: 'value' });
 * ```
 */
async function writeJson(filePath: string, data: unknown): Promise<void> {
  await fs.writeFile(filePath, `${JSON.stringify(data, void 0, 2)}\n`, 'utf8');
}

export {
  fileExists,
  hasMp3Files,
  listImmediateDirectories,
  listMp3Files,
  normalizeUrlPath,
  stableSort,
  writeJson,
};
