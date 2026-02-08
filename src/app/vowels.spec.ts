import { describe, expect, it } from 'vitest';

import { vowels } from './vowels';

describe('vowels data', () => {
  it('exposes a non-empty vowel record', () => {
    expect(Object.keys(vowels).length).toBeGreaterThan(0);
  });
});
