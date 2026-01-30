import type { RouterStateSnapshot } from '@angular/router';

import { MinimalRouterStateSerializer } from '@ngrx/router-store';

import type { AppRouterState } from './app-router.state';

/**
 * Serializes the router, providing custom information.
 */
export class RouterSerializer extends MinimalRouterStateSerializer {
  /**
   * Serializes the current {@link RouterStateSnapshot}.
   * @param routerState The last router snapshot.
   * @returns The updated route state.
   * @example
   * ```typescript
   * ```
   */
  public override serialize(routerState: RouterStateSnapshot): AppRouterState {
    const minimalSnapshot = super.serialize(routerState);
    const path = minimalSnapshot.root.firstChild?.routeConfig?.path;

    return { ...minimalSnapshot, path };
  }
}
