import type { Action } from '@ngrx/store';

import { describe, expect, it } from 'vitest';

import { initialSessionsState, sessionsReducer } from './sessions.reducer';

describe('sessions reducer', () => {
  it('returns the initial state for unknown actions', () => {
    const result = sessionsReducer(initialSessionsState, {
      type: 'noop',
    } as Action);

    expect(result).toStrictEqual(initialSessionsState);
  });
});
