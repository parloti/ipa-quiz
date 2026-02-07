import { describe, expect, it } from 'vitest';

import * as rootStore from './public-api';

describe('root store public api', () => {
  it('exports root store symbols', () => {
    expect(rootStore).toBeDefined();
    expect(Object.keys(rootStore).length).toBeGreaterThan(0);
  });
});
