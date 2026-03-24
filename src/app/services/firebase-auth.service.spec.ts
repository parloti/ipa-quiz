import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { ServiceSpecContext } from './firebase-auth.service.spec.utilities';

import { FirebaseAuthService } from './firebase-auth.service';
import {
  buildRemoteState,
  buildUser,
  createDeferred,
  createServiceSpecContext,
  expectProtectedStateCleared,
  handleUser,
  setupSoundEnrichmentRace,
} from './firebase-auth.service.spec.utilities';

describe(FirebaseAuthService, () => {
  let context: ServiceSpecContext;

  beforeEach(() => {
    context = createServiceSpecContext();
  });

  it('can be injected with dependencies', () => {
    const service = TestBed.inject(FirebaseAuthService);

    expect(service).toBeDefined();
  });

  it('throws a user-facing error when auth is unavailable for sign-in', async () => {
    context.firebaseServiceMock.getAuth.mockReturnValue(void 0);

    await expect(
      context.service.signInWithEmail('user@example.com', 'secret1'),
    ).rejects.toThrowError(
      'Authentication is currently unavailable. Please try again later.',
    );
  });

  describe('protected account transitions', () => {
    it('does not enable protected account capabilities for unverified users', async () => {
      await handleUser(
        context.service,
        buildUser({ emailVerified: false, isAnonymous: false, uid: 'user-2' }),
      );

      expect(context.appStoreMock.clearProtectedState).toHaveBeenCalledWith();
      expect(context.cloudSyncMock.clearUser).toHaveBeenCalledWith();
      expect(context.cloudSyncMock.fetchRemoteState).not.toHaveBeenCalled();
      expect(context.cloudSyncMock.setUser).not.toHaveBeenCalled();
    });

    it('clears protected account state when auth resolves to signed out', async () => {
      await handleUser(context.service, void 0);

      expect(context.appStoreMock.clearProtectedState).toHaveBeenCalledWith();
      expect(context.cloudSyncMock.clearUser).toHaveBeenCalledWith();
      expect(context.cloudSyncMock.fetchRemoteState).not.toHaveBeenCalled();
      expect(context.cloudSyncMock.setUser).not.toHaveBeenCalled();
    });

    it('restores and enables protected account capabilities for verified users', async () => {
      await handleUser(
        context.service,
        buildUser({ emailVerified: true, isAnonymous: false, uid: 'user-3' }),
      );

      expect(context.cloudSyncMock.fetchRemoteState).toHaveBeenCalledWith(
        'user-3',
      );
      expect(context.cloudSyncMock.setUser).toHaveBeenCalledWith('user-3');
      expect(context.appStoreMock.clearProtectedState).not.toHaveBeenCalled();
    });

    it('ignores stale remote restore results after auth changes', async () => {
      const deferredRemote = createDeferred<
        ReturnType<typeof buildRemoteState> | undefined
      >();

      context.cloudSyncMock.fetchRemoteState.mockReturnValueOnce(
        deferredRemote.promise,
      );

      const restoringUser = handleUser(
        context.service,
        buildUser({ emailVerified: true, isAnonymous: false, uid: 'user-4' }),
      );

      await handleUser(context.service, void 0);

      deferredRemote.resolve(buildRemoteState());
      await restoringUser;

      expect(context.appStoreMock.restoreState).not.toHaveBeenCalled();

      expectProtectedStateCleared(
        context.appStoreMock,
        context.cloudSyncMock,
        'user-4',
      );
    });

    it('does not enable sync when remote restore fails', async () => {
      context.cloudSyncMock.fetchRemoteState.mockRejectedValue(
        new Error('offline'),
      );

      await handleUser(
        context.service,
        buildUser({ emailVerified: true, isAnonymous: false, uid: 'user-5' }),
      );

      expect(context.appStoreMock.restoreState).not.toHaveBeenCalled();

      expectProtectedStateCleared(
        context.appStoreMock,
        context.cloudSyncMock,
        'user-5',
      );

      expect(context.cloudSyncMock.setUser).not.toHaveBeenCalled();
    });

    it('ignores stale remote restore results when auth changes during sound enrichment', async () => {
      const deferredSounds = setupSoundEnrichmentRace(
        context.cloudSyncMock,
        context.phonemeSoundsServiceMock,
      );

      const restoringUser = handleUser(
        context.service,
        buildUser({ emailVerified: true, isAnonymous: false, uid: 'user-6' }),
      );

      await Promise.resolve();
      await handleUser(context.service, void 0);

      deferredSounds.resolve([{}]);
      await restoringUser;

      expect(context.appStoreMock.restoreState).not.toHaveBeenCalled();

      expectProtectedStateCleared(
        context.appStoreMock,
        context.cloudSyncMock,
        'user-6',
      );
    });
  });
});
