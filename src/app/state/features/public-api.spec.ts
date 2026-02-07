import { describe, expect, it } from 'vitest';

import * as featuresExports from './public-api';

describe('features public api', () => {
  it('exports feature symbols', () => {
    expect(featuresExports).toBeDefined();
    expect(Object.keys(featuresExports).length).toBeGreaterThan(0);
  });
});
