import { describe, expect, it } from 'vitest';

import { environment } from './environment.development';

describe('environment.development', () => {
  it('defines firebase config', () => {
    expect(environment.firebaseConfig).toBeDefined();
  });
});
