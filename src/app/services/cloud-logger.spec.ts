import { describe, expect, it } from 'vitest';

import { logCloudDiff } from './cloud-logger';

describe(logCloudDiff, () => {
  it('does not throw for empty input', () => {
    expect(() => {
      logCloudDiff({ changes: {}, constructorName: 'State' });
    }).not.toThrowError();
  });
});
