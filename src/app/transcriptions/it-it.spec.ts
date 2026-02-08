import { describe, expect, it } from 'vitest';

import { itIT } from './it-it';

describe('itIT transcriptions', () => {
  it('provides entries for Italian', () => {
    expect(itIT.length).toBeGreaterThan(0);
    expect(itIT[0]?.symbol).toBe('i');
  });
});
