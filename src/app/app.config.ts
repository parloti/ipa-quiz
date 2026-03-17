import type { ApplicationConfig } from '@angular/core';

import {
  importProvidersFrom,
  isDevMode,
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
// eslint-disable-next-line import-x/no-unassigned-import -- side-effect import
import 'hammerjs';

import { routes } from './app.routes';
import { CustomReuseStrategy } from './reuse-strategy';
import { routerDebugTracing } from './router-debug-tracing';
import { serviceWorkerUpdateInitializer } from './service-worker-update';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- migration to animate.enter/leave pending
    provideAnimationsAsync(),
    importProvidersFrom(MatSnackBarModule),
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideEnvironmentInitializer(routerDebugTracing),
    provideEnvironmentInitializer(serviceWorkerUpdateInitializer),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
    { provide: RouteReuseStrategy, useClass: CustomReuseStrategy },
    // Signal stores are providedIn: 'root', no explicit providers needed
  ],
};
