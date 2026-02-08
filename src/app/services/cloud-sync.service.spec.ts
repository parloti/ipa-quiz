import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { CloudSyncService } from './cloud-sync.service';
import { FirebaseService } from './firebase.service';

describe(CloudSyncService, () => {
  it('can be injected', () => {
    TestBed.configureTestingModule({
      providers: [
        CloudSyncService,
        { provide: FirebaseService, useValue: { getFirestore: vi.fn() } },
      ],
    });

    const service = TestBed.inject(CloudSyncService);

    expect(service).toBeDefined();
  });
});
