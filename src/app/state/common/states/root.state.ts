import type { QuizId } from '../../../models/quiz';

/**
 * Represents the root state that doesn't belong to any feature.
 */
export interface RootState {
  /** The unique identifier of the currently opened quiz, if any. */
  currentQuizId: QuizId | undefined;
  /** The version of the state schema. */
  version: number;
}
