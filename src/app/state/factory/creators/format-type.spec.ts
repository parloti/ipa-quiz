import { describe, expect, it } from 'vitest';

import { formatType } from './format-type';

describe('format type helper', () => {
  it('formats an action type', () => {
    expect(formatType('[Test]', 'feature', 'Action')).toBe(
      '[Test] {feature} Action',
    );
  });

  it('returns a formatter when action name is omitted', () => {
    const formatter = formatType('[Test]', 'feature');

    expect(formatter('Action')).toBe('[Test] {feature} Action');
  });
});
