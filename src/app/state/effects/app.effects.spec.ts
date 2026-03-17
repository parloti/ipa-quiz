import type { State } from '@app/models';

import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Actions } from '@ngrx/effects';
import { provideMockStore } from '@ngrx/store/testing';
import { of, Subject } from 'rxjs';
import { describe, expect, it } from 'vitest';

import {
  CloudSyncService,
  FirebaseAuthService,
  PhonemeSoundsService,
} from '../../services';
import { RootFacade } from '../root-store';
import { AppEffects } from './app.effects';

describe(AppEffects, () => {
  it('creates the effects instance', () => {
    const actionsSubject = new Subject<{ type: string }>();
    const actions = new Actions(actionsSubject);

    TestBed.configureTestingModule({
      providers: [
        { provide: Actions, useValue: actions },
        {
          provide: CloudSyncService,
          useValue: {
            sync: async (): Promise<void> => {
              await Promise.resolve();
            },
          },
        },
        {
          provide: FirebaseAuthService,
          useValue: { init: (): void => void 0 },
        },
        {
          provide: PhonemeSoundsService,
          useValue: {
            async listSoundsByChars(): Promise<string[]> {
              await Promise.resolve();
              return [];
            },
            async listSoundsByUnicodes(): Promise<string[]> {
              await Promise.resolve();
              return [];
            },
          },
        },
        {
          provide: RootFacade,
          useValue: { state$: of<State | undefined>(void 0) },
        },
        {
          provide: Router,
          useValue: {
            async navigate(): Promise<boolean> {
              await Promise.resolve();
              return true;
            },
          },
        },
        provideMockStore(),
      ],
    });

    const effects = TestBed.inject(AppEffects);

    expect(effects instanceof AppEffects).toBe(true);
  });
});
