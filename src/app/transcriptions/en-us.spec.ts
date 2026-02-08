import { describe, expect, it } from 'vitest';

import { enUS } from './en-us';

describe('enUS transcriptions', () => {
  it('provides entries for American English', () => {
    expect(enUS.length).toBeGreaterThan(0);
    expect(enUS[0]?.symbol).toBe('i');
  });
});
