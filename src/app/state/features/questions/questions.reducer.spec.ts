import type { Action } from '@ngrx/store';

import { describe, expect, it } from 'vitest';

import { initialQuestionsState, questionsReducer } from './questions.reducer';

describe('questions reducer', () => {
  it('returns the initial state for unknown actions', () => {
    const result = questionsReducer(initialQuestionsState, {
      type: 'noop',
    } as Action);

    expect(result).toStrictEqual(initialQuestionsState);
  });
});
