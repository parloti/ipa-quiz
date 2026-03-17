import { describe, expect, it } from 'vitest';

import type { AppEnvironment } from './environment.model';

describe('environment.model', () => {
  it('allows optional Firebase emulator targets', () => {
    const environment: AppEnvironment = {
      enableServiceWorker: false,
      serviceWorkerRegistrationStrategy: 'registerWhenStable:30000',
    };

    expect(environment.enableServiceWorker).toBe(false);
    expect(environment.firebaseEmulators).toBeUndefined();
    expect(environment.serviceWorkerRegistrationStrategy).toBe(
      'registerWhenStable:30000',
    );
  });
});
