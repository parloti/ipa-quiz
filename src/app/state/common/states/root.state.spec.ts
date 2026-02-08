import { describe, expect, it } from 'vitest';

import type { RootState } from './root.state';

describe('root state', () => {
  it('allows optional currentQuizId', () => {
    const state: RootState = { currentQuizId: void 0, version: 1 };

    expect(state.version).toBe(1);
    expect(state.currentQuizId).toBe(void 0);
  });
});
