import { keyValueIdentity } from '../../utils/key-value-identity';

const _featureNames = keyValueIdentity({
  questions: 'questions',
  quizzes: 'quizzes',
  sessions: 'sessions',
} as const);

/**
 * Name of each of the feature states.
 */
export const featureNames = Object.freeze(_featureNames);

/**
 * Represents the feature name keys.
 */
export type FeatureNameKeys = keyof typeof featureNames;

/**
 * Creates a record between the given type and the feature name keys.
 * @template T The type to be matched by each key.
 */
export type FeatureNameKeysRecord<T = unknown> = Record<FeatureNameKeys, T>;

/**
 * Utility type to check for missing feature names in a record.
 */
export type MissingFeatureNames<TRecord extends object> = Exclude<
  FeatureNameKeys,
  Exclude<keyof TRecord, keyof object>
>;
