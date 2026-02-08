import { describe, expect, it } from 'vitest';

import type { INormalizedState } from './state-normalization.types';

describe('state-normalization types', () => {
  it('allows normalized state shape', () => {
    const state: INormalizedState = {
      currentQuizId: void 0,
      questions: {},
      quizzes: {},
      sessions: {},
      version: 1,
    };

    expect(state.version).toBe(1);
    expect(state.currentQuizId).toBe(void 0);
    expect(Object.keys(state.questions)).toHaveLength(0);
    expect(Object.keys(state.quizzes)).toHaveLength(0);
    expect(Object.keys(state.sessions)).toHaveLength(0);
  });
});
