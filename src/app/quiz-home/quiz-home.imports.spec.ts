import { describe, expect, it } from 'vitest';

import { quizHomeImports } from './quiz-home.imports';

const describeQuizHomeImports = (): void => {};

describe(describeQuizHomeImports, () => {
  it('contains the quiz home imports', () => {
    expect(quizHomeImports.length).toBeGreaterThan(0);
  });
});
