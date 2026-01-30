type ICreateType<TSource extends string, TFeatureName extends string> = <
  TActionName extends string,
>(
  actionName: TActionName,
) => ICreatorType<TSource, TFeatureName, TActionName>;

/**
 * Represents a action type.
 * @template TSource The action source type.
 * @template TFeatureName The feature name type.
 * @template TActionName The action's proper name type.
 */
type ICreatorType<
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
  actionName: TActionName,
): ICreatorType<TSource, TFeatureName, TActionName>;

/**
 * Create a creator type formater.
 * @template TSource The action source type.
 * @template TFeatureName The feature name type.
 * @param source The action source, to indicate where the action was triggered from.
 * @param featureName The feature to which the action belongs.
 * @returns A factory to format the creator type.
 * @example
 * ```typescript
 * ```
 */
function formatType<TSource extends string, TFeatureName extends string>(
  source: TSource,
  featureName: TFeatureName,
): ICreateType<TSource, TFeatureName>;

/**
 * Formats the creator type or creates a formater.
 * @template TSource The action source type.
 * @template TFeatureName The feature name type.
 * @template TActionName The action's proper name type.
 * @param source The action source, to indicate where the action was triggered from.
 * @param featureName The feature to which the action belongs.
 * @param actionName The action's proper name.
 * @returns The composite name for the action, or a function that finalizes the creation of the name.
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
  | ICreateType<TSource, TFeatureName>
  | ICreatorType<TSource, TFeatureName, TActionName> {
  if (actionName !== void 0) {
    return `[${source}] {${featureName}} ${actionName}`;
  }
  return <TActionName extends string>(actionName: TActionName) =>
    `[${source}] {${featureName}} ${actionName}`;
}

export { formatType, type ICreatorType };
