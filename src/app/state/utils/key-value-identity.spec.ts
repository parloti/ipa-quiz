import { describe, expect, it } from 'vitest';

import { keyValueIdentity } from './key-value-identity';

describe(keyValueIdentity, () => {
  it('returns the same object reference', () => {
    const input = { alpha: 'alpha', beta: 'beta' } as const;

    const result = keyValueIdentity(input);

    expect(result).toBe(input);
    expect(result).toStrictEqual(input);
  });
});
