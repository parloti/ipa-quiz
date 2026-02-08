import { describe, expect, it } from 'vitest';

import { getTestVowels } from './quiz.component.test-helpers';

describe('quiz.component.test-helpers', () => {
  it('returns two fixture vowels', () => {
    const vowels = getTestVowels();

    expect(vowels).toHaveLength(2);
  });
});
