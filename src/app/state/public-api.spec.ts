import { describe, expect, it } from 'vitest';

import * as stateExports from './public-api';

describe('state public api', () => {
  it('exports state symbols', () => {
    expect(stateExports).toBeDefined();
    expect(Object.keys(stateExports).length).toBeGreaterThan(0);
  });
});
