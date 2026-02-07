import { describe, expect, it } from 'vitest';

import * as routerExports from './public-api';

describe('router public API', () => {
  it('exports router symbols', () => {
    expect(routerExports).toBeDefined();
    expect(Object.keys(routerExports).length).toBeGreaterThan(0);
  });
});
