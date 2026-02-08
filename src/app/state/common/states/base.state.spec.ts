import { describe, expect, it } from 'vitest';

import { createInitialBaseState } from './base.state';

describe(createInitialBaseState, () => {
  it('builds a clean base state', () => {
    const state = createInitialBaseState();

    expect(state.loaded).toBe(false);
    expect(state.loading).toBe(false);
    expect(state.error).toBe(void 0);
  });
});
