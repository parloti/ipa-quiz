import { describe, expect, it } from 'vitest';

import { quizImports } from './quiz.imports';

const describeQuizImports = (): void => {};

describe(describeQuizImports, () => {
  it('contains the quiz imports', () => {
    expect(quizImports.length).toBeGreaterThan(0);
  });
});
