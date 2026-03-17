import type { PhonemeSound, SessionId } from '@app/models';
import type { PhonemeSoundsService } from '@app/root';

import { describe, expect, it } from 'vitest';

import { createQuestionsWithSounds } from './create-questions';

describe(createQuestionsWithSounds, () => {
  it('creates questions for a session', async () => {
    const service = {
      listSoundsByChars: async (): Promise<PhonemeSound[]> => {
        await Promise.resolve();
        return [];
      },
      listSoundsByUnicodes: async (): Promise<PhonemeSound[]> => {
        await Promise.resolve();
        return [];
      },
    } satisfies Pick<
      PhonemeSoundsService,
      'listSoundsByChars' | 'listSoundsByUnicodes'
    >;
    const sessionId =
      'session-00000000-0000-0000-0000-000000000001' as SessionId;

    const questions = await createQuestionsWithSounds(
      sessionId,
      service as unknown as PhonemeSoundsService,
    );

    expect(questions.length).toBeGreaterThan(0);
  });
});
