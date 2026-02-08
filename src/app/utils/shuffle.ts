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
  const arrayCopy = array;

  for (let index = arrayCopy.length - 1; index > 0; index -= 1) {
    const randIndex = Math.floor(Math.random() * (index + 1));
    const temporary = arrayCopy[index];
    arrayCopy[index] = arrayCopy[randIndex];
    arrayCopy[randIndex] = temporary;
  }
}
