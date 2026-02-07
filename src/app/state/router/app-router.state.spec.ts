import { describe, expectTypeOf, it } from 'vitest';

import type { AppRouterState } from './app-router.state';

describe('app router state', () => {
  it('includes the path field', () => {
    expectTypeOf<AppRouterState>().toHaveProperty('path');
  });
});
