import { describe, expect, it } from 'vitest';

import * as testing from './testing';

describe('state testing utilities', () => {
  it('exports compatibility helpers', () => {
    expect(testing).toBeDefined();
    expect(Object.keys(testing)).toStrictEqual(
      expect.arrayContaining(['actions', 'quizFeature']),
    );
  });
});
