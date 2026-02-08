/**
 * Converts a title case string literal (or snake/kebab case) to camel case.
 * @template S The input string literal type.
 * @returns The camel-cased string literal type.
 * @example
 * ```typescript
 * type Result = CamelCase<"My Title Case String">;
 * // Result is "myTitleCaseString"
 * ```
 */
type CamelCase<S extends string> = Join<CamelCasify<Words<S>>>;

// 4. Applies casing logic to the words tuple (first word lowercase, rest capitalized)
type CamelCasify<T> = T extends [infer Head, ...infer Rest]
  ? [WordCase<Head, 'lower'>, ...PascalCasify<Rest>]
  : [];

// 2. Joins a tuple of words into a single string
type Join<T extends unknown[], Accumulator extends string = ''> = T extends [
  infer Head extends string,
  ...infer Rest,
]
  ? Join<Rest, `${Accumulator}${Head}`>
  : Accumulator;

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
 * Converts a string to camel case at runtime.
 * @template Text The input string literal type.
 * @param text The text to convert.
 * @returns The camel-cased string.
 * @example
 * ```typescript
 * const value = toCamelCase('Hello world');
 * ```
 */
function toCamelCase<Text extends string>(text: Text): CamelCase<Text> {
  const pattern = /[^\dA-Za-z]+(?<char>.)/gu;
  return text
    .toLowerCase()
    .replaceAll(
      pattern,
      (...arguments_: [string, string, number, string, { char?: string }?]) =>
        (arguments_[4]?.char ?? '').toUpperCase(),
    ) as CamelCase<Text>;
}

export { toCamelCase };
export type { CamelCase };
