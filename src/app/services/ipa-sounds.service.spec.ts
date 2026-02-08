import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { IpaSoundsService } from './ipa-sounds.service';

describe(IpaSoundsService, () => {
  it('can be injected', () => {
    TestBed.configureTestingModule({ providers: [IpaSoundsService] });

    const service = TestBed.inject(IpaSoundsService);

    expect(service).toBeDefined();
  });
});
