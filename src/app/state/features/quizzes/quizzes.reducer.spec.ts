import type { Action } from '@ngrx/store';

import { describe, expect, it } from 'vitest';

import { initialQuizzesState, quizzesReducer } from './quizzes.reducer';

describe('quizzes reducer', () => {
  it('returns the initial state for unknown actions', () => {
    const result = quizzesReducer(initialQuizzesState, {
      type: 'noop',
    } as Action);

    expect(result).toStrictEqual(initialQuizzesState);
  });
});
