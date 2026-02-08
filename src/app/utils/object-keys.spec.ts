import { describe, expect, it } from 'vitest';

import { objectKeys } from './object-keys';

describe(objectKeys, () => {
  it('returns the object keys', () => {
    const input = { alpha: 1, beta: 2 };

    const keys = objectKeys(input);

    expect(keys).toStrictEqual(['alpha', 'beta']);
  });
});
