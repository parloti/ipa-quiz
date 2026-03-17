import { keyValueIdentity } from '@app/utils';

const featureNameMap = keyValueIdentity({
  questions: 'questions',
  quizzes: 'quizzes',
  sessions: 'sessions',
} as const);

/**
 * Name of each of the feature states.
 */
const featureNames = Object.freeze(featureNameMap);

/**
 * Represents the feature name keys.
 */
type FeatureNameKeys = keyof typeof featureNames;

/**
 * Creates a record between the given type and the feature name keys.
 * @template T The type to be matched by each key.
 */
type FeatureNameKeysRecord<T = unknown> = Record<FeatureNameKeys, T>;

/**
 * Utility type to check for missing feature names in a record.
 * @template TRecord The record being checked.
 */
type MissingFeatureNames<TRecord extends object> = Exclude<
  FeatureNameKeys,
  Exclude<keyof TRecord, keyof object>
>;

export {
  type FeatureNameKeys,
  type FeatureNameKeysRecord,
  featureNames,
  type MissingFeatureNames,
};
