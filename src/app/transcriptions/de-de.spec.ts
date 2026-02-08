import { describe, expect, it } from 'vitest';

import { deDE } from './de-de';

describe('deDE transcriptions', () => {
  it('provides entries for German', () => {
    expect(deDE.length).toBeGreaterThan(0);
    expect(deDE[0]?.symbol).toBe('i');
  });
});
