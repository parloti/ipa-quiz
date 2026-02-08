import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { FirebaseService } from './firebase.service';

describe(FirebaseService, () => {
  it('can be injected', () => {
    TestBed.configureTestingModule({ providers: [FirebaseService] });

    const service = TestBed.inject(FirebaseService);

    expect(service).toBeDefined();
  });
});
