import { describe, expect, it } from 'vitest';

import { createInitialBaseState } from './public-api';

describe('states public api', () => {
  it('re-exports state helpers', () => {
    const state = createInitialBaseState();

    expect(state.loaded).toBe(false);
  });
});
