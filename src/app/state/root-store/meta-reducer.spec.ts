import { describe, expect, it } from 'vitest';

import { provideMetaReducer } from './meta-reducer';

describe('meta reducer', () => {
  it('provides a meta reducer factory', () => {
    const provider = provideMetaReducer();

    expect(provider).toBeDefined();
    expect(provider.provide).toBeDefined();
  });
});
