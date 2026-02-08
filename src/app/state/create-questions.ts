import type { Question, SessionId } from '@app/models';
import type { PhonemeSoundsService } from '../services/phoneme-sounds.service';

import {
  applySoundIndexes,
  buildSoundMap,
  collectVowelsNeedingSounds,
  createQuestionsBase,
} from './create-questions.helpers';

/**
 * Create questions for a session and enrich them with sounds when available.
 * @param sessionId Identifier of the session.
 * @param phonemeSoundsService Service for loading phoneme audio.
 * @returns Questions ready for the quiz.
 * @example
 * ```typescript
 * const questions = await createQuestionsWithSounds(sessionId, soundService);
 * ```
 */
const createQuestionsWithSounds = async (
  sessionId: SessionId,
  phonemeSoundsService: PhonemeSoundsService,
): Promise<Question[]> => {
  const questions = createQuestionsBase(sessionId);
  try {
    await enrichQuestionsWithSounds(questions, phonemeSoundsService);
  } catch {
    // Ignore sound preload failures and continue with text-only questions.
  }
  return questions;
};

/**
 * Enrich questions with sound metadata when available.
 * @param questions Questions to update.
 * @param phonemeSoundsService Service for loading phoneme audio.
 * @returns Resolves when enrichment is complete.
 * @example
 * ```typescript
 * await enrichQuestionsWithSounds(questions, soundService);
 * ```
 */
const enrichQuestionsWithSounds = async (
  questions: Question[],
  phonemeSoundsService: PhonemeSoundsService,
): Promise<void> => {
  const vowelsNeedingSounds = collectVowelsNeedingSounds(questions);
  const soundsByVowelId = await buildSoundMap(
    vowelsNeedingSounds,
    phonemeSoundsService,
  );

  for (const question of questions) {
    applySoundIndexes(question, soundsByVowelId);
  }
};

export { createQuestionsWithSounds, enrichQuestionsWithSounds };
