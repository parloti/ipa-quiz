import { describe, expect, it } from 'vitest';

import * as sessionsExports from './public-api';

describe('sessions public api', () => {
  it('exports session symbols', () => {
    expect(sessionsExports).toBeDefined();
    expect(Object.keys(sessionsExports).length).toBeGreaterThan(0);
  });
});
