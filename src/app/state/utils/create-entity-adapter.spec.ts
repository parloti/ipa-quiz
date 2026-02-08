import { describe, expect, it } from 'vitest';

import { createStandardEntityAdapter } from './create-entity-adapter';

describe(createStandardEntityAdapter, () => {
  it('uses the entity id for selectId', () => {
    const adapter = createStandardEntityAdapter<{ id: string; name: string }>();

    expect(adapter.selectId({ id: 'entity-1', name: 'Entity' })).toBe(
      'entity-1',
    );
  });
});
