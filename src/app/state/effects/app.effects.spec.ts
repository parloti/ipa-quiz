import type { State } from '@app/models';
import type { Action } from '@ngrx/store';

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
    const actionsSubject = new Subject<Action>();
    const actions = new Actions(actionsSubject);

    TestBed.configureTestingModule({
      providers: [
        { provide: Actions, useValue: actions },
        {
          provide: CloudSyncService,
          useValue: { sync: (): Promise<void> => Promise.resolve() },
        },
        {
          provide: FirebaseAuthService,
          useValue: { init: (): void => void 0 },
        },
        {
          provide: PhonemeSoundsService,
          useValue: {
            listSoundsByChars: (): Promise<string[]> => Promise.resolve([]),
            listSoundsByUnicodes: (): Promise<string[]> => Promise.resolve([]),
          },
        },
        {
          provide: RootFacade,
          useValue: { state$: of<State | undefined>(void 0) },
        },
        {
          provide: Router,
          useValue: { navigate: async (): Promise<boolean> => true },
        },
        provideMockStore(),
      ],
    });

    const effects = TestBed.inject(AppEffects);

    expect(effects).toBeTruthy();
  });
});
