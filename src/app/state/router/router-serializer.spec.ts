import { describe, expect, it } from 'vitest';

import { RouterSerializer } from './router-serializer';

describe('router serializer', () => {
  it('exposes serialize', () => {
    const serializer = new RouterSerializer();

    expect(serializer.serialize).toBeTypeOf('function');
  });
});
