import { describe, expect, it } from 'vitest';

import { quizzesSelectors, selectQuizzesState } from './quizzes.selectors';

describe('quizzes selectors', () => {
  it('exports selectors', () => {
    expect(selectQuizzesState).toBeTypeOf('function');
    expect(quizzesSelectors.selectQuizzesState).toBeDefined();
  });
});
