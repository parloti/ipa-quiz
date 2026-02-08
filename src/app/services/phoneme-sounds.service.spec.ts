import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PhonemeSoundsService } from './phoneme-sounds.service';

interface MockResponse {
  json: () => Promise<unknown>;
  ok: boolean;
  status: number;
  statusText: string;
}

/**
 * Builds a failing mock response.
 * @param status HTTP status code.
 * @param statusText HTTP status text.
 * @returns Mock response payload.
 * @example
 * ```typescript
 * const response = responseError(500, 'Error');
 * ```
 */
function responseError(status = 500, statusText = 'Error'): MockResponse {
  return {
    json: async (): Promise<unknown> => {
      await Promise.resolve();
      return {};
    },
    ok: false,
    status,
    statusText,
  };
}

/**
 * Builds a successful mock response.
 * @param data Response data payload.
 * @returns Mock response payload.
 * @example
 * ```typescript
 * const response = responseOk({ ok: true });
 * ```
 */
function responseOk(data: unknown): MockResponse {
  return {
    json: async (): Promise<unknown> => {
      await Promise.resolve();
      return data;
    },
    ok: true,
    status: 200,
    statusText: 'OK',
  };
}

describe(PhonemeSoundsService, () => {
  let service: PhonemeSoundsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PhonemeSoundsService);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('picks a matching sound url by chars', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);

    const fetchMock = vi.fn(async (url: string): Promise<MockResponse> => {
      await Promise.resolve();
      if (url.includes('sounds/manifest.json')) {
        return responseOk({
          generatedAt: 'now',
          sources: [
            {
              sourceId: 'ipa',
              voices: [
                {
                  count: 1,
                  manifestUrl: 'sounds/ipa/jill_house/manifest.json',
                  path: 'sounds/ipa/jill_house',
                  voiceId: 'jill_house',
                },
              ],
            },
          ],
          version: 1,
        });
      }

      if (url.includes('sounds/ipa/jill_house/manifest.json')) {
        return responseOk({
          count: 2,
          files: [
            {
              chars: 'i',
              codepoints: [105],
              file: '0069.mp3',
              stem: '0069',
              url: 'sounds/ipa/jill_house/0069.mp3',
            },
            {
              chars: 'x',
              codepoints: [120],
              file: '9999.mp3',
              stem: '9999',
              url: 'sounds/ipa/jill_house/9999.mp3',
            },
          ],
          generatedAt: 'now',
          path: 'sounds/ipa/jill_house',
          sourceId: 'ipa',
          version: 2,
          voiceId: 'jill_house',
        });
      }

      return responseError(404, 'Not Found');
    });

    vi.stubGlobal('fetch', fetchMock as unknown as typeof fetch);

    const url = await service.pickSoundUrlByChars('i');

    expect(url).toBe('sounds/ipa/jill_house/0069.mp3');
  });

  it('returns undefined when no match exists', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);

    const fetchMock = vi.fn(async (url: string): Promise<MockResponse> => {
      await Promise.resolve();
      if (url.includes('sounds/manifest.json')) {
        return responseOk({
          generatedAt: 'now',
          sources: [
            {
              sourceId: 'ipa',
              voices: [
                {
                  count: 1,
                  manifestUrl: 'sounds/ipa/jill_house/manifest.json',
                  path: 'sounds/ipa/jill_house',
                  voiceId: 'jill_house',
                },
              ],
            },
          ],
          version: 1,
        });
      }

      if (url.includes('sounds/ipa/jill_house/manifest.json')) {
        return responseOk({
          count: 0,
          files: [],
          generatedAt: 'now',
          path: 'sounds/ipa/jill_house',
          sourceId: 'ipa',
          version: 2,
          voiceId: 'jill_house',
        });
      }

      return responseError(404, 'Not Found');
    });

    vi.stubGlobal('fetch', fetchMock as unknown as typeof fetch);

    const url = await service.pickSoundUrlByChars('i');

    expect(url).toBeUndefined();
  });

  it('converts unicodes to chars and reuses chars lookup', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);

    const fetchMock = vi.fn(async (url: string): Promise<MockResponse> => {
      await Promise.resolve();
      if (url.includes('sounds/manifest.json')) {
        return responseOk({
          generatedAt: 'now',
          sources: [
            {
              sourceId: 'ipa',
              voices: [
                {
                  count: 1,
                  manifestUrl: 'sounds/ipa/jill_house/manifest.json',
                  path: 'sounds/ipa/jill_house',
                  voiceId: 'jill_house',
                },
              ],
            },
          ],
          version: 1,
        });
      }

      if (url.includes('sounds/ipa/jill_house/manifest.json')) {
        return responseOk({
          count: 1,
          files: [
            {
              chars: 'i',
              codepoints: [105],
              file: '0069.mp3',
              stem: '0069',
              url: 'sounds/ipa/jill_house/0069.mp3',
            },
          ],
          generatedAt: 'now',
          path: 'sounds/ipa/jill_house',
          sourceId: 'ipa',
          version: 2,
          voiceId: 'jill_house',
        });
      }

      return responseError(404, 'Not Found');
    });

    vi.stubGlobal('fetch', fetchMock as unknown as typeof fetch);

    const url = await service.pickSoundUrlByUnicodes(['U+0069']);

    expect(url).toBe('sounds/ipa/jill_house/0069.mp3');
  });

  it('caches index and voice manifests across calls', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);

    const fetchMock = vi.fn(async (url: string): Promise<MockResponse> => {
      await Promise.resolve();
      if (url.includes('sounds/manifest.json')) {
        return responseOk({
          generatedAt: 'now',
          sources: [
            {
              sourceId: 'ipa',
              voices: [
                {
                  count: 1,
                  manifestUrl: 'sounds/ipa/jill_house/manifest.json',
                  path: 'sounds/ipa/jill_house',
                  voiceId: 'jill_house',
                },
              ],
            },
          ],
          version: 1,
        });
      }

      if (url.includes('sounds/ipa/jill_house/manifest.json')) {
        return responseOk({
          count: 1,
          files: [
            {
              chars: 'i',
              codepoints: [105],
              file: '0069.mp3',
              stem: '0069',
              url: 'sounds/ipa/jill_house/0069.mp3',
            },
          ],
          generatedAt: 'now',
          path: 'sounds/ipa/jill_house',
          sourceId: 'ipa',
          version: 2,
          voiceId: 'jill_house',
        });
      }

      return responseError(404, 'Not Found');
    });

    vi.stubGlobal('fetch', fetchMock as unknown as typeof fetch);

    await service.pickSoundUrlByChars('i');
    await service.pickSoundUrlByChars('i');

    const indexCalls = fetchMock.mock.calls.filter(
      ([argument]) =>
        typeof argument === 'string' &&
        argument.includes('sounds/manifest.json'),
    );
    const voiceCalls = fetchMock.mock.calls.filter(
      ([argument]) =>
        typeof argument === 'string' &&
        argument.includes('sounds/ipa/jill_house/manifest.json'),
    );

    expect(indexCalls).toHaveLength(1);
    expect(voiceCalls).toHaveLength(1);
  });
});
