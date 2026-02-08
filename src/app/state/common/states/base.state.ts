/**
 * The base structure of all feature states.
 */
export interface BaseState {
  /** Error message if loading failed. */
  error: string | undefined;
  /** Whether the state has been loaded. */
  loaded: boolean;
  /** Whether the state is currently loading. */
  loading: boolean;
}

/**
 * Creates an initial base state.
 * @returns An initial base state object.
 * @example
 * ```typescript
 * const baseState = createInitialBaseState();
 * ```
 */
export function createInitialBaseState(): BaseState {
  return {
    error: void 0,
    loaded: false,
    loading: false,
  };
}
