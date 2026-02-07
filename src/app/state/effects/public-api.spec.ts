import { describe, expect, it } from 'vitest';

import * as effectsExports from './public-api';

describe('effects public api', () => {
  it('exports effect symbols', () => {
    expect(effectsExports).toBeDefined();
    expect(Object.keys(effectsExports).length).toBeGreaterThan(0);
  });
});
