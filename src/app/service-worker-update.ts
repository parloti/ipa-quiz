import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SwUpdate } from '@angular/service-worker';
import { filter, from, map, mergeMap, take, tap } from 'rxjs';

/**
 * Initializes service worker update handling.
 * @example
 * ```typescript
 * serviceWorkerUpdateInitializer();
 * ```
 */
export function serviceWorkerUpdateInitializer(): void {
  const swUpdate = inject(SwUpdate);
  const snackBar = inject(MatSnackBar);

  if (!swUpdate.isEnabled) {
    return;
  }

  swUpdate.versionUpdates
    .pipe(
      filter(event => event.type === 'VERSION_READY'),
      mergeMap(() => from(swUpdate.activateUpdate())),
      map(() => snackBar.open('New version available', 'Reload')),
      mergeMap(snackBarReference => snackBarReference.onAction().pipe(take(1))),
      tap(() => {
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- runtime guard for SSR/service worker
        if (globalThis.window !== void 0) {
          globalThis.window.location.reload();
        }
      }),
    )
    .subscribe({
      error: (error: unknown): void => {
        void error;
      },
    });
}
