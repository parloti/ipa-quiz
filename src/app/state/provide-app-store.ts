import type { EnvironmentProviders, Provider } from '@angular/core';

import {
  DEFAULT_ROUTER_FEATURENAME,
  provideRouterStore,
  routerReducer,
  RouterState,
} from '@ngrx/router-store';
import { provideStore } from '@ngrx/store';

import { provideFeatureStates } from './feature-states';
import { provideMetaReducer, rootReducer } from './root-store';
import { RouterSerializer } from './router';

/**
 * Provides the App Store providers.
 * @returns The App Store providers.
 * @example
 * ```typescript
 * ```
 */
export function provideAppStore(): (EnvironmentProviders | Provider)[] {
  return [
    provideStore(
      { [DEFAULT_ROUTER_FEATURENAME]: routerReducer, root: rootReducer },
      {
        runtimeChecks: {
          strictActionSerializability: false,
          strictActionTypeUniqueness: true,
          strictActionWithinNgZone: false,
          strictStateSerializability: false,
        },
      },
    ),
    provideMetaReducer(),
    provideFeatureStates(),
    provideRouterStore({
      routerState: RouterState.Full,
      serializer: RouterSerializer,
      stateKey: 'router2',
    }),
  ];
}
