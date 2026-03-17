import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SwUpdate } from '@angular/service-worker';
import { EMPTY } from 'rxjs';
import { describe, expect, it } from 'vitest';

import { serviceWorkerUpdateInitializer } from './service-worker-update';

describe(serviceWorkerUpdateInitializer, () => {
  it('returns early when service worker is disabled', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: SwUpdate,
          useValue: {
            activateUpdate: async (): Promise<void> => {
              // mock
            },
            isEnabled: false,
            versionUpdates: EMPTY,
          },
        },
        {
          provide: MatSnackBar,
          useValue: {
            open: (): { onAction: () => typeof EMPTY } => ({
              onAction: () => EMPTY,
            }),
          },
        },
      ],
    });

    expect(() => {
      TestBed.runInInjectionContext(() => {
        serviceWorkerUpdateInitializer();
      });
    }).not.toThrowError();
  });
});
