import { describe, expect, it } from 'vitest';

import { CustomReuseStrategy } from './reuse-strategy';

describe(CustomReuseStrategy, () => {
  it('disables reuse by default', () => {
    const strategy = new CustomReuseStrategy();

    expect(strategy.shouldReuseRoute()).toBe(false);
  });
});
