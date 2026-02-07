type CreatorFactory<TSource extends string, TFeatureName extends string> = <
  TAction extends string,
>(
  actionName: TAction,
) => CreatorType<TSource, TFeatureName, TAction>;

/**
 * Represents a action type.
 * @template TSource The action source type.
 * @template TFeatureName The feature name type.
 * @template TActionName The action's proper name type.
 */
type CreatorType<
  TSource extends string,
  TFeatureName extends string,
  TActionName extends string,
> = `[${TSource}] {${TFeatureName}} ${TActionName}`;

/**
 * Formats the creator type.
 * @template TSource The action source type.
 * @template TFeatureName The feature name type.
 * @template TActionName The action's proper name type.
 * @param source The action source, to indicate where the action was triggered from.
 * @param featureName The feature to which the action belongs.
 * @param actionName The action's proper name.
 * @returns The composite type for the creator.
 * @example
 * ```typescript
 * ```
 */
function formatType<
  TSource extends string,
  TFeatureName extends string,
  TActionName extends string,
>(
  source: TSource,
  featureName: TFeatureName,
  actionName?: TActionName,
):
  | CreatorFactory<TSource, TFeatureName>
  | CreatorType<TSource, TFeatureName, TActionName> {
  if (actionName !== void 0) {
    return `[${source}] {${featureName}} ${actionName}`;
  }
  return <TActionInner extends string>(name: TActionInner) =>
    `[${source}] {${featureName}} ${name}`;
}

export { formatType };
export type { CreatorFactory, CreatorType };
