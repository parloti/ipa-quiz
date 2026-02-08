/**
 * Returns the input object as-is but with a narrowed type.
 * Useful for creating type-safe constant objects.
 * @template T The record type to preserve as a literal type.
 * @param record The object to return with narrowed type.
 * @returns The same object with its literal type preserved.
 * @example
 * ```typescript
 * ```
 */
export function keyValueIdentity<T extends Record<string, string>>(
  record: T,
): T {
  return record;
}
