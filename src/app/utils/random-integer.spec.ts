import { describe, expect, it } from 'vitest';

import { randomInteger } from './random-integer';

describe(randomInteger, () => {
  it(`should return random between min and max`, () => {
    const ranges: [number, number][] = [
      [1, 2],
      [-1, 0],
      [-1, 1],
    ];
    for (const [min, max] of ranges) {
      const result = randomInteger(min, max);

      expect(result).toBeGreaterThanOrEqual(min);
      expect(result).toBeLessThan(max);
    }
  });

  it(`should return max if range is empty`, () => {
    const values = [-2, -1, 0, 1, 2];
    for (const max of values) {
      const result = randomInteger(max, max);

      expect(result).toBe(max);
    }
  });

  it(`should swap range if min is greater than max`, () => {
    const ranges: [number, number][] = [
      [1, 0],
      [2, 1],
      [-1, -2],
      [1, -1],
    ];
    for (const [min, max] of ranges) {
      const result = randomInteger(min, max);

      expect(result).toBeGreaterThanOrEqual(max);
      expect(result).toBeLessThan(min);
    }
  });
});
