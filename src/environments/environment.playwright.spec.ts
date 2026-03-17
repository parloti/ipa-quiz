import { describe, expect, it } from 'vitest';

import { environment } from './environment.playwright';

describe('environment.playwright', () => {
  it('enables service worker and emulator config for Playwright runs', () => {
    expect(environment.enableServiceWorker).toBe(true);
    expect(environment.firebaseEmulators?.auth?.port).toBe(9099);
    expect(environment.serviceWorkerRegistrationStrategy).toBe(
      'registerImmediately',
    );
  });
});
