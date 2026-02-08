type CreatorFactory<TSource extends string, TFeatureName extends string> = <
  TAction extends string,
>(
  actionName: TAction,
) => CreatorType<TSource, TFeatureName, TAction>;

type NormalizedSource<TSource extends string> = TSource extends `[${string}]`
  ? TSource
  : `[${TSource}]`;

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
> = `${NormalizedSource<TSource>} {${TFeatureName}} ${TActionName}`;

/**
 * Formats the creator type.
 * @template TSource The action source type.
 * @template TFeatureName The feature name type.
 * @template TActionName The action's proper name type.
 * @param source The action source, to indicate where the action was triggered from.
 * @param featureName The feature to which the action belongs.
 * @returns The composite type for the creator.
 * @param actionName The action's proper name.
 */
function formatType<TSource extends string, TFeatureName extends string>(
  source: TSource,
  featureName: TFeatureName,
): CreatorFactory<TSource, TFeatureName>;
function formatType<
  TSource extends string,
  TFeatureName extends string,
  TActionName extends string,
>(
  source: TSource,
  featureName: TFeatureName,
  actionName: TActionName,
): CreatorType<TSource, TFeatureName, TActionName>;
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
  const normalizedSource = (
    source.startsWith('[') && source.endsWith(']') ? source : `[${source}]`
  ) as NormalizedSource<TSource>;
  if (actionName !== void 0) {
    return `${normalizedSource} {${featureName}} ${actionName}`;
  }
  return <TActionInner extends string>(name: TActionInner) =>
    `${normalizedSource} {${featureName}} ${name}`;
}

export { formatType };
export type { CreatorFactory, CreatorType };
