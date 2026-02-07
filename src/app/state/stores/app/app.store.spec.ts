import { describe, expect, it } from 'vitest';

import { AppStore } from './app.store';

describe('app store', () => {
  it('is defined', () => {
    expect(AppStore).toBeDefined();
  });
});
