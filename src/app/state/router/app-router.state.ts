import type { MinimalRouterStateSnapshot } from '@ngrx/router-store';

/**
 * Represents the state of the feature router.
 */
export interface AppRouterState extends MinimalRouterStateSnapshot {
  /**
   * The configured path for the current route.
   */
  path: string | undefined;
}
