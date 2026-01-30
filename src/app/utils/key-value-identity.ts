/**
 * This function takes an object as a parameter and returns it without modification, but requires that the key and value of each pair be equal.
 * @template T The type of the object.
 * @param obj The object whose key and value of each pair are equal.
 * @returns The object without modification.
 * @example
 * ```typescript
 * ```
 */
export function keyValueIdentity<T extends { [P in keyof T]: P }>(obj: T): T {
  return obj;
}
