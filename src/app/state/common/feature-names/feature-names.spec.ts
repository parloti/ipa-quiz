import { describe, expect, it } from 'vitest';

import { featureNames } from './feature-names';

describe('featureNames', () => {
  it('contains expected feature keys', () => {
    const keys = Object.keys(featureNames);

    expect(keys).toContain('questions');
    expect(keys).toContain('quizzes');
    expect(keys).toContain('sessions');
  });
});
