import { describe, expect, it } from 'vitest';

import {
  questionsSelectors,
  selectQuestionsState,
} from './questions.selectors';

describe('questions selectors', () => {
  it('exports selectors', () => {
    expect(selectQuestionsState).toBeTypeOf('function');
    expect(questionsSelectors.selectQuestionsState).toBeDefined();
  });
});
