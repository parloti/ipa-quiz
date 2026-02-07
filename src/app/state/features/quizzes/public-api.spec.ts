import { describe, expect, it } from 'vitest';

import * as quizzesExports from './public-api';

describe('quizzes public api', () => {
  it('exports quiz symbols', () => {
    expect(quizzesExports).toBeDefined();
    expect(Object.keys(quizzesExports).length).toBeGreaterThan(0);
  });
});
