import type { Action } from '@ngrx/store';

import { describe, expect, it } from 'vitest';

import { initialRootState, rootReducer } from './root.reducer';

describe('root reducer', () => {
  it('returns the initial state for unknown actions', () => {
    const result = rootReducer(initialRootState, { type: 'noop' } as Action);

    expect(result).toStrictEqual(initialRootState);
  });
});
