import type { EntityAdapter } from '@ngrx/entity';

import { createEntityAdapter } from '@ngrx/entity';

/**
 * Creates an entity adapter with standard configuration.
 * All entities must have an `id` property of type string.
 * @template Entity The entity type, which must have an `id` property of type string.
 * @param options Optional `createEntityAdapter` configuration to override defaults.
 * @returns An entity adapter configured with standard selectId and sortComparer.
 * @example
 * ```typescript
 * ```
 */
export function createStandardEntityAdapter<Entity extends { id: string }>(
  options?: Parameters<typeof createEntityAdapter<Entity>>[0],
): EntityAdapter<Entity> {
  return createEntityAdapter<Entity>({
    selectId: entity => entity.id,
    sortComparer: (entity1, entity2) => entity1.id.localeCompare(entity2.id),
    ...options,
  });
}
