import { describe, expect, it } from 'vitest';

import * as questionsExports from './public-api';

describe('questions public api', () => {
  it('exports question symbols', () => {
    expect(questionsExports).toBeDefined();
    expect(Object.keys(questionsExports).length).toBeGreaterThan(0);
  });
});
