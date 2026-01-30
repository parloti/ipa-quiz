/**
 * Converts a title case string literal (or snake/kebab case) to camel case.
 * @example
 * ```typescript
 *  type Result = CamelCase<"My Title Case String">;
 *  // Result is "myTitleCaseString"
 * ```
 */
export type CamelCase<S extends string> = Join<CamelCasify<Words<S>>>;

// 4. Applies casing logic to the words tuple (first word lowercase, rest capitalized)
type CamelCasify<T> = T extends [infer Head, ...infer Rest]
  ? [WordCase<Head, 'lower'>, ...PascalCasify<Rest>]
  : [];

// 2. Joins a tuple of words into a single string
type Join<T extends unknown[], Acc extends string = ''> = T extends [
  infer Head extends string,
  ...infer Rest,
]
  ? Join<Rest, `${Acc}${Head}`>
  : Acc;

// Helper for CamelCasify to capitalize subsequent words
type PascalCasify<T> = T extends [infer Head, ...infer Rest]
  ? [WordCase<Head, 'pascal'>, ...PascalCasify<Rest>]
  : [];

// Define common word separators
type Separator = ' ' | '-' | '_';

// 3. Converts a single word to the correct case (lowercase for the first word, capitalized for others)
type WordCase<S, C extends 'lower' | 'pascal'> = {
  lower: Lowercase<S & string>;
  pascal: Capitalize<string & WordCase<S, 'lower'>>;
}[C];

// 1. Splits the input string into words based on separators
type Words<S extends string> =
  S extends `${infer Word}${Separator}${infer Rest}`
    ? [Word, ...Words<Rest>]
    : [S];

/**
 * @param text
 * @example
 * ```typescript
 * ```
 */
export function toCamelCase<Text extends string>(text: Text): CamelCase<Text> {
  return text
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) =>
      chr.toUpperCase(),
    ) as CamelCase<Text>;
}
