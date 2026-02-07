import { describe, expect, it } from 'vitest';

import { selectSessionsState, sessionsSelectors } from './sessions.selectors';

describe('sessions selectors', () => {
  it('exports selectors', () => {
    expect(selectSessionsState).toBeTypeOf('function');
    expect(sessionsSelectors.selectSessionsState).toBeDefined();
  });
});
