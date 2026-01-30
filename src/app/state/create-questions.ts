import type { Option, OptionId } from '../models/option';
import type { Question, QuestionId } from '../models/question';
import type { SessionId } from '../models/session';
import type { VowelEntity, VowelId } from '../models/vowel';
import type { PhonemeSoundsService } from '../services/phoneme-sounds.service';

import { QuestionElement } from '../models/question-element';
import { randomInteger } from '../utils/random-integer';
import { shuffle } from '../utils/shuffle';
import { vowels } from '../vowels';

/*
 *This file intentionally contains the quiz-question generator.
 *It is a bit loop-heavy by nature, so we locally relax some complexity rules.
 */
/* eslint-disable max-lines-per-function, max-statements */

/**
 * @param sessionId
 * @param phonemeSoundsService
 * @example
 * ```typescript
 * ```
 */
export async function createQuestionsWithSounds(
  sessionId: SessionId,
  phonemeSoundsService: PhonemeSoundsService,
): Promise<Question[]> {
  const questions = createQuestionsBase(sessionId);
  try {
    await enrichQuestionsWithSounds(questions, phonemeSoundsService);
  } catch (error) {
    console.warn(
      '[createQuestionsWithSounds] Unable to preload sounds; continuing without sound metadata.',
      error,
    );
  }
  return questions;
}

/**
 * @param questions
 * @param phonemeSoundsService
 * @example
 * ```typescript
 * ```
 */
export async function enrichQuestionsWithSounds(
  questions: Question[],
  phonemeSoundsService: PhonemeSoundsService,
): Promise<void> {
  const vowelsNeedingSounds = collectVowelsNeedingSounds(questions);
  const soundsByVowelId = new Map<
    VowelId,
    NonNullable<VowelEntity['sounds']>
  >();

  for (const vowel of vowelsNeedingSounds.values()) {
    const soundsByChars = await phonemeSoundsService.listSoundsByChars(
      vowel.letter,
    );
    const sounds =
      soundsByChars.length > 0
        ? soundsByChars
        : await phonemeSoundsService.listSoundsByUnicodes(
            vowel.symbols.map(symbol => symbol.code),
          );
    soundsByVowelId.set(vowel.id, sounds);
  }

  for (const question of questions) {
    if (question.type === QuestionElement.Sound) {
      const sounds = soundsByVowelId.get(question.vowel.id);
      if (sounds && sounds.length > 0) {
        question.vowel.sounds = sounds;
        (question as { soundIndex?: number }).soundIndex ??= randomInteger(
          0,
          sounds.length,
        );
      }
    }
    for (const option of Object.values(question.options ?? {})) {
      const sounds = soundsByVowelId.get(option.vowelId);
      if (sounds && sounds.length > 0) {
        (option as { soundIndex?: number }).soundIndex ??= randomInteger(
          0,
          sounds.length,
        );
      }
    }
  }
}

/**
 * @param questions
 * @example
 * ```typescript
 * ```
 */
function collectVowelsNeedingSounds(questions: readonly Question[]) {
  const vowelsNeedingSounds = new Map<VowelId, VowelEntity>();

  for (const question of questions) {
    // Add the question's vowel
    vowelsNeedingSounds.set(question.vowel.id, question.vowel);

    // Add each option's vowel
    for (const option of Object.values(question.options ?? {})) {
      const vowel = vowels[option.vowelId];
      if (vowel) {
        vowelsNeedingSounds.set(option.vowelId, vowel);
      }
    }
  }

  return vowelsNeedingSounds;
}

/**
 * @param sessionId
 * @example
 * ```typescript
 * ```
 */
function createQuestionsBase(sessionId: SessionId): Question[] {
  const nQuestions = 10;
  const nAnswers = 5;
  const vowelList = Object.values(vowels);
  const vowelCount = vowelList.length;

  const questionStemVowelIds = new Set<VowelId>();
  const questionOptionVowelsById = new Map<VowelId, VowelEntity[]>();

  while (questionStemVowelIds.size < nQuestions) {
    const optionVowelIds = new Set<VowelId>();
    const stemIndex = randomInteger(0, vowelCount);
    const stemVowel = vowelList[stemIndex];

    questionStemVowelIds.add(stemVowel.id);
    optionVowelIds.add(stemVowel.id);

    while (optionVowelIds.size < nAnswers) {
      const answerIndex = randomInteger(0, vowelCount);
      const answerVowel = vowelList[answerIndex];
      optionVowelIds.add(answerVowel.id);
    }

    const optionVowels = [...optionVowelIds]
      .map(optionVowelId => vowels[optionVowelId])
      .filter((vowel): vowel is VowelEntity => vowel !== undefined);

    questionOptionVowelsById.set(stemVowel.id, optionVowels);
  }

  const questionStemVowels = [...questionStemVowelIds]
    .map(questionStemVowelId => vowels[questionStemVowelId])
    .filter((vowel): vowel is VowelEntity => vowel !== undefined);

  const elements = [
    QuestionElement.Letter,
    QuestionElement.Sound,
    QuestionElement.Name,
  ] as const;

  const minElementIndex = 0;
  const maxElementIndex = 2;

  const questions = questionStemVowels.map((vowel, index) => {
    const questionElements = new Set<QuestionElement>();

    while (questionElements.size < 3) {
      const elementIndex = randomInteger(minElementIndex, maxElementIndex + 1);
      questionElements.add(elements[elementIndex]);
    }

    const [askType, ...answerType] = [...questionElements.values()];

    const optionsArr = questionOptionVowelsById
      .get(vowel.id)!
      .map((optionVowel): Option => {
        const type = Math.random() < 0.5 ? answerType[0] : answerType[1];
        const optionId = `option-${crypto.randomUUID()}` as OptionId;
        return {
          id: optionId,
          letter: optionVowel.letter,
          name: optionVowel.name,
          sounds: optionVowel.sounds,
          type,
          vowelId: optionVowel.id,
        } as Option;
      });

    shuffle(optionsArr);

    const questionId = `question-${crypto.randomUUID()}` as QuestionId;

    const question: Question = {
      answered: false,
      id: questionId,
      index,
      options: Object.fromEntries(
        optionsArr.map(option => [option.id, option]),
      ),
      selectedAnswer: void 0,
      sessionId,
      type: askType,
      vowel,
    } as Question;

    return question;
  });

  return questions;
}
