import { describe, expect, it } from 'vitest';

import { provideFeatureStates } from './feature-states';

describe('feature states', () => {
  it('returns providers', () => {
    const providers = provideFeatureStates();

    expect(providers).toBeDefined();
    expect(Array.isArray(providers)).toBe(true);
  });
});
