import { describe, expect, it } from 'vitest';

import { createInitialBaseState, updateState } from './public-api';

describe('common public api', () => {
  it('re-exports common helpers', () => {
    const state = createInitialBaseState();
    const updated = updateState(state, { loaded: true });

    expect(updated.loaded).toBe(true);
  });
});
