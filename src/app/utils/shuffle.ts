/**
 * Shuffle an array in-place using the Fisher–Yates algorithm.
 * @param array The array to shuffle in-place.
 * @example
 * ```typescript
 * const arr = [1, 2, 3, 4, 5];
 * shuffle(arr);
 * console.log(arr); // e.g., [3, 5, 1, 4, 2]
 * ```
 */
export function shuffle(array: unknown[]): void {
  const arr = array;

  for (let idx = arr.length - 1; idx > 0; idx -= 1) {
    const randIdx = Math.floor(Math.random() * (idx + 1));
    const temp = arr[idx];
    arr[idx] = arr[randIdx];
    arr[randIdx] = temp;
  }
}
