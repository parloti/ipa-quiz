import { Question } from '../models/question';
import { QuestionElement } from '../models/question-element';
import { Vowel, VowelId } from '../models/vowel';
import { PhonemeSoundsService } from '../services/phoneme-sounds.service';
import { randomInteger } from '../utils/random-integer';
import { shuffle } from '../utils/shuffle';
import { vowels } from '../vowels';

/*
  This file intentionally contains the quiz-question generator.
  It is a bit loop-heavy by nature, so we locally relax some complexity rules.
*/
/* eslint-disable max-lines-per-function, max-statements */

function createQuestionsBase(): Question[] {
  const nQuestions = 10;
  const nAnswers = 5;

  const questionStemVowelIds = new Set<VowelId>();
  const questionOptionVowelsById = new Map<VowelId, Vowel[]>();

  while (questionStemVowelIds.size < nQuestions) {
    const optionVowelIds = new Set<VowelId>();
    const minVowelId = 1;
    const maxVowelId = vowels.length;
    const stemId =
      `vowel-${randomInteger(minVowelId, maxVowelId + 1)}` as const;

    questionStemVowelIds.add(stemId);
    optionVowelIds.add(stemId);

    while (optionVowelIds.size < nAnswers) {
      const answerId =
        `vowel-${randomInteger(minVowelId, maxVowelId + 1)}` as const;
      optionVowelIds.add(answerId);
    }

    const optionVowels = [...optionVowelIds]
      .map(optionVowelId => vowels.find(vowel => vowel.id === optionVowelId))
      .filter((vowel): vowel is Vowel => vowel !== undefined);

    questionOptionVowelsById.set(stemId, optionVowels);
  }

  const questionStemVowels = [...questionStemVowelIds]
    .map(questionStemVowelId =>
      vowels.find(vowel => vowel.id === questionStemVowelId),
    )
    .filter((vowel): vowel is Vowel => vowel !== undefined);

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

    const optionsArr = questionOptionVowelsById.get(vowel.id)!.map(
      optionVowel =>
        ({
          ...optionVowel,
          type: Math.random() < 0.5 ? answerType[0] : answerType[1],
        }) as Vowel & { type: QuestionElement },
    );

    shuffle(optionsArr);

    const question: Question = {
      vowel,
      answered: false,
      type: askType,
      index: index,
      selectedAnswer: void 0,
      options: Object.fromEntries(optionsArr.map(o => [o.id, o])) as any,
    };

    return question;
  });

  return questions;
}

function collectVowelsNeedingSounds(questions: readonly Question[]) {
  const vowelsNeedingSounds = new Map<VowelId, Vowel>();

  for (const question of questions) {
    for (const option of Object.values(question.options ?? {})) {
      vowelsNeedingSounds.set(option.id, option);
    }
  }

  return vowelsNeedingSounds;
}

export async function enrichQuestionsWithSounds(
  questions: Question[],
  phonemeSoundsService: PhonemeSoundsService,
): Promise<void> {
  const vowelsNeedingSounds = collectVowelsNeedingSounds(questions);
  const soundsByVowelId = new Map<VowelId, NonNullable<Vowel['sounds']>>();

  for (const vowel of vowelsNeedingSounds.values()) {
    const soundsByChars = await phonemeSoundsService.listSoundsByChars(
      vowel.letter,
    );
    const sounds =
      soundsByChars.length > 0
        ? soundsByChars
        : await phonemeSoundsService.listSoundsByUnicodes(
            vowel.symbols.unicodes,
          );
    soundsByVowelId.set(vowel.id, sounds);
  }

  for (const question of questions) {
    if (question.type === QuestionElement.Sound) {
      const sounds = soundsByVowelId.get(question.vowel.id);
      if (sounds && sounds.length > 0) {
        question.vowel.sounds = sounds;
        question.vowel.soundIndex ??= randomInteger(0, sounds.length);
      }
    }
    for (const option of Object.values(question.options ?? {})) {
      const sounds = soundsByVowelId.get(option.id);
      if (sounds && sounds?.length > 0) {
        option.sounds = sounds;
        option.soundIndex ??= randomInteger(0, sounds.length);
      }
    }
  }
}

export async function createQuestionsWithSounds(
  phonemeSoundsService: PhonemeSoundsService,
): Promise<Question[]> {
  const questions = createQuestionsBase();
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
