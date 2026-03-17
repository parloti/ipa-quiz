/**
 * Merge and mutate the state.
 * @template TState State type.
 * @param state The current state object.
 * @param updates The updates to be applied to the state.
 * @returns A new object with the state data replaced by the one contained in the updates.
 * @example
 * ```typescript
 * const next = updateState({ loaded: false }, { loaded: true });
 * ```
 */
export const updateState = <TState extends object>(
  state: TState,
  ...updates: (Partial<TState> | undefined)[]
): TState => {
  const merged = { ...state };
  for (const update of updates) {
    if (update !== void 0) {
      Object.assign(merged, update);
    }
  }
  return merged;
};
