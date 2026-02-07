import { describe, expect, it } from 'vitest';

import { rootSelectors, selectRootState } from './root.selectors';

describe('root selectors', () => {
  it('exports selectors', () => {
    expect(selectRootState).toBeTypeOf('function');
    expect(rootSelectors.selectRootState).toBeDefined();
  });
});
