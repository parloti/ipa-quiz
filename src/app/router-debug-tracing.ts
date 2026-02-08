import { inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Enables tracing of activated routes.
 * @example
 * ```typescript
 * ```
 */
export function routerDebugTracing(): void {
  if (typeof ngDevMode === 'undefined' || Boolean(ngDevMode)) {
    inject(Router).events.subscribe({
      complete: () => void 0,
      error: (error: unknown): void => {
        void error;
      },
      next: event => {
        void event;
      },
    });
  }
}
