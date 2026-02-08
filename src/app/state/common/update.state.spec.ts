import { describe, expect, it } from 'vitest';

import { updateState } from './update.state';

describe(updateState, () => {
  it('applies partial updates', () => {
    const result = updateState({ loaded: false }, { loaded: true });

    expect(result.loaded).toBe(true);
  });
});
