import type { SessionId } from '@app/models';
import type { PhonemeSoundsService } from '@app/root';

import { identity } from 'ts-brand';
import { describe, expect, it } from 'vitest';

import { createQuestionsWithSounds } from './create-questions';

describe(createQuestionsWithSounds, () => {
  it('creates questions for a session', async () => {
    const service: PhonemeSoundsService = {
      listSoundsByChars: async (): Promise<string[]> => {
        await Promise.resolve();
        return [];
      },
      listSoundsByUnicodes: async (): Promise<string[]> => {
        await Promise.resolve();
        return [];
      },
    };
    const sessionId = identity<SessionId>('session-1');

    const questions = await createQuestionsWithSounds(sessionId, service);

    expect(questions.length).toBeGreaterThan(0);
  });
});
