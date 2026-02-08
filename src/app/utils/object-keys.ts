/**
 * Returns the keys of the object.
 * @template TObject The type of the object.
 * @param object_ The object to get the keys of.
 * @returns A array of the keys of the object.
 * @example
 * ```typescript
 * ```
 */
export function objectKeys<TObject extends object>(
  object_: TObject,
): (keyof TObject)[] {
  const keys = Object.keys(object_) as (keyof TObject)[];

  return keys;
}
