import { TestBed } from '@angular/core/testing';

import { AppStore } from '@app/state';

import { describe, expect, it, vi } from 'vitest';

import { CloudSyncService } from './cloud-sync.service';
import { FirebaseAuthService } from './firebase-auth.service';
import { FirebaseService } from './firebase.service';
import { PhonemeSoundsService } from './phoneme-sounds.service';

describe(FirebaseAuthService, () => {
  it('can be injected with dependencies', () => {
    TestBed.configureTestingModule({
      providers: [
        FirebaseAuthService,
        {
          provide: AppStore,
          useValue: { restoreState: vi.fn() },
        },
        {
          provide: CloudSyncService,
          useValue: { clearUser: vi.fn(), setUser: vi.fn() },
        },
        {
          provide: FirebaseService,
          useValue: { init: vi.fn() },
        },
        {
          provide: PhonemeSoundsService,
          useValue: {
            listSoundsByChars: vi.fn(),
            listSoundsByUnicodes: vi.fn(),
          },
        },
      ],
    });

    const service = TestBed.inject(FirebaseAuthService);

    expect(service).toBeDefined();
  });
});
