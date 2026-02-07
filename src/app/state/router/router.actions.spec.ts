import { describe, expect, it } from 'vitest';

import { APP_ROUTER_NAVIGATED, APP_ROUTER_NAVIGATION } from './router.actions';

describe('router actions', () => {
  it('exposes action types', () => {
    expect(APP_ROUTER_NAVIGATED.type).toBeDefined();
    expect(APP_ROUTER_NAVIGATION.type).toBeDefined();
  });
});
