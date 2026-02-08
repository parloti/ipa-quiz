import { describe, expect, it } from 'vitest';

import { featureNames } from './public-api';

describe('feature-names public api', () => {
  it('re-exports feature names', () => {
    expect(featureNames).toBeDefined();
  });
});
