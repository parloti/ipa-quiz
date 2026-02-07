import { describe, expect, it } from 'vitest';

import {
  goBack,
  restoreState,
  rootActions,
  setCurrentQuizId,
} from './root.actions';

describe('root actions', () => {
  it('exposes action creators', () => {
    expect(goBack).toBeTypeOf('function');
    expect(restoreState).toBeTypeOf('function');
    expect(setCurrentQuizId).toBeTypeOf('function');
    expect(rootActions).toBeDefined();
  });
});
