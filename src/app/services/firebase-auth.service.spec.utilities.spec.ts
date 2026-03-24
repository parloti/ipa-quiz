import { describe, expect, it } from 'vitest';

import {
  createDeferred,
  createServiceSpecContext,
} from './firebase-auth.service.spec.utilities';

describe('firebase-auth.service.spec.utilities', () => {
  it('creates a service spec context', () => {
    const context = createServiceSpecContext();

    expect(context.service).toBeDefined();
  });

  it('creates deferred promises with a resolver', async () => {
    const deferred = createDeferred<number>();

    deferred.resolve(1);

    await expect(deferred.promise).resolves.toBe(1);
  });
});
