import { describe, expect, it } from 'vitest';

import { provideAppStore } from './provide-app-store';

describe('app store providers', () => {
  it('returns providers', () => {
    const providers = provideAppStore();

    expect(providers).toBeDefined();
    expect(Array.isArray(providers)).toBe(true);
  });
});
