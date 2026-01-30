/**
 * Return a random integer >= `min` and < `max`.
 *
 * The function first normalises the bounds: it uses the next integer greater
 * than or equal to `min` and the previous integer less than or equal to
 * `max`, then returns an integer in that half-open range.
 * @param min The lower bound (inclusive after ceiling).
 * @param max The upper bound (exclusive before flooring).
 * @returns A random integer x such that ceil(min) <= x < floor(max).
 * @example
 * ```typescript
 * randomInteger(1.2, 5.9); // 1..5
 * ```
 */
export function randomInteger(min: number, max: number): number {
  let hi = max;
  let lo = min;
  if (lo > hi) [lo, hi] = [hi, lo];

  const maxFloored = Math.floor(hi);
  const minCeiled = Math.ceil(lo);
  const range = maxFloored - minCeiled;
  const randomOffset = Math.random() * range;
  const value = randomOffset + minCeiled;
  return Math.floor(value);
}
