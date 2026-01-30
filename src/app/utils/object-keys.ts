/**
 * Returns the keys of the object.
 * @template TObj The type of the object.
 * @param obj The object to get the keys of.
 * @returns A array of the keys of the object.
 * @example
 * ```typescript
 * ```
 */
export function objectKeys<TObj extends object>(obj: TObj): (keyof TObj)[] {
  const keys = Object.keys(obj) as (keyof TObj)[];

  return keys;
}
