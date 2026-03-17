/* eslint-disable import-x/max-dependencies -- app bootstrap composes many framework providers in one file */

import type { ApplicationConfig } from '@angular/core';

import {
  importProvidersFrom,
  inject,
  provideBrowserGlobalErrorListeners,
  provideEnvironmentInitializer,
  provideZonelessChangeDetection,
} from '@angular/core';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import {
  provideRouter,
  RouteReuseStrategy,
  withComponentInputBinding,
} from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { environment } from '@app/environments';
// eslint-disable-next-line import-x/no-unassigned-import -- side-effect import
import 'hammerjs';

import { routes } from './app.routes';
import { CustomReuseStrategy } from './reuse-strategy';
import { routerDebugTracing } from './router-debug-tracing';
import { serviceWorkerUpdateInitializer } from './service-worker-update';
import { FirebaseAuthService, FirebaseService } from './services';

/**
 * Initializes Firebase early so environment-specific auth and emulator wiring is
 * active before components and side effects subscribe.
 * @example
 * ```typescript
 * firebaseInitializer();
 * ```
 */
function firebaseInitializer(): void {
  const firebaseService = inject(FirebaseService);
  const firebaseAuthService = inject(FirebaseAuthService);

  firebaseService.init();
  firebaseAuthService.init();
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- migration to animate.enter/leave pending
    provideAnimationsAsync(),
    importProvidersFrom(MatSnackBarModule),
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideEnvironmentInitializer(firebaseInitializer),
    provideEnvironmentInitializer(routerDebugTracing),
    provideEnvironmentInitializer(serviceWorkerUpdateInitializer),
    provideServiceWorker('ngsw-worker.js', {
      enabled: environment.enableServiceWorker,
      registrationStrategy: environment.serviceWorkerRegistrationStrategy,
    }),
    { provide: RouteReuseStrategy, useClass: CustomReuseStrategy },
    // Signal stores are providedIn: 'root', no explicit providers needed
  ],
};
