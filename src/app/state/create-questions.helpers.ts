/* eslint-disable max-lines -- helper file with data generation */
import type {
  Option,
  OptionId,
  Question,
  QuestionId,
  SessionId,
  VowelEntity,
  VowelId,
} from '@app/models';

import { QuestionElement } from '@app/models';
import { randomInteger, shuffle } from '@app/utils';

import type { PhonemeSoundsService } from '../services';

import { vowels } from '../vowels';

const buildSoundMap = async (
  vowelsNeedingSounds: Map<VowelId, VowelEntity>,
  phonemeSoundsService: PhonemeSoundsService,
): Promise<Map<VowelId, NonNullable<VowelEntity['sounds']>>> => {
  const entries = await Promise.all(
    [...vowelsNeedingSounds.values()].map(async vowel => {
      const soundsByChars = await phonemeSoundsService.listSoundsByChars(
        vowel.letter,
      );
      const sounds =
        soundsByChars.length > 0
          ? soundsByChars
          : await phonemeSoundsService.listSoundsByUnicodes(
              vowel.symbols.map(symbol => symbol.code),
            );

      return [vowel.id, sounds] as const;
    }),
  );

  return new Map<VowelId, NonNullable<VowelEntity['sounds']>>(entries);
};

const selectQuestionElements = (): QuestionElement[] => {
  const elements = [
    QuestionElement.Letter,
    QuestionElement.Sound,
    QuestionElement.Name,
  ] as const;
  const questionElements = new Set<QuestionElement>();
  const minElementIndex = 0;
  const maxElementIndex = 2;

  while (questionElements.size < 3) {
    const elementIndex = randomInteger(minElementIndex, maxElementIndex + 1);
    const element = elements[elementIndex];
    if (element !== void 0) {
      questionElements.add(element);
    }
  }

  return [...questionElements.values()];
};

const selectStemVowel = (vowelList: VowelEntity[]): VowelEntity => {
  const stemIndex = randomInteger(0, vowelList.length);
  const stemVowel = vowelList[stemIndex];

  if (stemVowel === void 0) {
    throw new Error('Expected a stem vowel to be selected.');
  }

  return stemVowel;
};

const buildOptionVowelsForStem = (
  stemVowel: VowelEntity,
  vowelList: VowelEntity[],
  nAnswers: number,
): VowelEntity[] => {
  const optionVowelIds = new Set<VowelId>([stemVowel.id]);
  const vowelCount = vowelList.length;

  while (optionVowelIds.size < nAnswers) {
    const answerIndex = randomInteger(0, vowelCount);
    const answerVowel = vowelList[answerIndex];
    if (answerVowel !== void 0) {
      optionVowelIds.add(answerVowel.id);
    }
  }

  return [...optionVowelIds]
    .map(optionVowelId => vowels[optionVowelId])
    .filter((vowel): vowel is VowelEntity => vowel !== void 0);
};

const buildQuestionOptionVowelsById = (
  vowelList: VowelEntity[],
  nQuestions: number,
  nAnswers: number,
): {
  questionOptionVowelsById: Map<VowelId, VowelEntity[]>;
  questionStemVowelIds: Set<VowelId>;
} => {
  const questionStemVowelIds = new Set<VowelId>();
  const questionOptionVowelsById = new Map<VowelId, VowelEntity[]>();
  while (questionStemVowelIds.size < nQuestions) {
    const stemVowel = selectStemVowel(vowelList);
    questionStemVowelIds.add(stemVowel.id);

    const optionVowels = buildOptionVowelsForStem(
      stemVowel,
      vowelList,
      nAnswers,
    );
    questionOptionVowelsById.set(stemVowel.id, optionVowels);
  }

  return { questionOptionVowelsById, questionStemVowelIds };
};

const buildQuestionStemVowels = (
  questionStemVowelIds: Set<VowelId>,
): VowelEntity[] =>
  [...questionStemVowelIds]
    .map(questionStemVowelId => vowels[questionStemVowelId])
    .filter((vowel): vowel is VowelEntity => vowel !== void 0);

const buildOptionsForQuestion = (
  optionVowels: VowelEntity[],
  answerTypes: QuestionElement[],
): Option[] => {
  const optionsArray = optionVowels.map((optionVowel): Option => {
    const type = Math.random() < 0.5 ? answerTypes[0] : answerTypes[1];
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

  shuffle(optionsArray);
  return optionsArray;
};

interface QuestionBuildInput {
  askType: QuestionElement;
  index: number;
  optionsArray: Option[];
  sessionId: SessionId;
  vowel: VowelEntity;
}

const buildQuestionFromOptions = ({
  askType,
  index,
  optionsArray,
  sessionId,
  vowel,
}: QuestionBuildInput): Question => {
  const questionId = `question-${crypto.randomUUID()}` as QuestionId;
  const options = Object.fromEntries(
    optionsArray.map(option => [option.id, option]),
  );

  return {
    answered: false,
    id: questionId,
    index,
    options,
    selectedAnswer: void 0,
    sessionId,
    type: askType,
    vowel,
  } as Question;
};

interface QuestionForVowelInput {
  index: number;
  optionVowels: VowelEntity[];
  sessionId: SessionId;
  vowel: VowelEntity;
}

const buildQuestionForVowel = ({
  index,
  optionVowels,
  sessionId,
  vowel,
}: QuestionForVowelInput): Question => {
  const questionElements = selectQuestionElements();
  const [askType, ...answerTypes] = questionElements;
  if (askType === void 0) {
    throw new Error('Expected a question ask type.');
  }
  const optionsArray = buildOptionsForQuestion(optionVowels, answerTypes);
  return buildQuestionFromOptions({
    askType,
    index,
    optionsArray,
    sessionId,
    vowel,
  });
};

const buildQuestionsForSession = (
  questionStemVowels: VowelEntity[],
  questionOptionVowelsById: Map<VowelId, VowelEntity[]>,
  sessionId: SessionId,
): Question[] => {
  const questions: Question[] = [];
  let index = 0;

  for (const vowel of questionStemVowels) {
    const optionVowels = questionOptionVowelsById.get(vowel.id);
    if (optionVowels !== void 0) {
      const question = buildQuestionForVowel({
        index,
        optionVowels,
        sessionId,
        vowel,
      });
      questions.push(question);
      index += 1;
    }
  }

  return questions;
};

const applySoundIndexes = (
  question: Question,
  soundsByVowelId: Map<VowelId, NonNullable<VowelEntity['sounds']>>,
): void => {
  if (question.type === QuestionElement.Sound) {
    const sounds = soundsByVowelId.get(question.vowel.id);
    if (sounds !== void 0 && sounds.length > 0) {
      question.vowel.sounds = sounds;
      (question as { soundIndex?: number }).soundIndex ??= randomInteger(
        0,
        sounds.length,
      );
    }
  }

  for (const option of Object.values(question.options)) {
    const sounds = soundsByVowelId.get(option.vowelId);
    if (sounds !== void 0 && sounds.length > 0) {
      (option as { soundIndex?: number }).soundIndex ??= randomInteger(
        0,
        sounds.length,
      );
    }
  }
};

/**
 * Collect vowels that may need audio metadata.
 * @param questions Questions to scan.
 * @returns Map of vowel IDs to vowel entities.
 * @example
 * ```typescript
 * const vowelsById = collectVowelsNeedingSounds(questions);
 * ```
 */
function collectVowelsNeedingSounds(
  questions: readonly Question[],
): Map<VowelId, VowelEntity> {
  const vowelsNeedingSounds = new Map<VowelId, VowelEntity>();

  for (const question of questions) {
    vowelsNeedingSounds.set(question.vowel.id, question.vowel);

    for (const option of Object.values(question.options)) {
      const vowel = vowels[option.vowelId];
      if (vowel !== void 0) {
        vowelsNeedingSounds.set(option.vowelId, vowel);
      }
    }
  }

  return vowelsNeedingSounds;
}

/**
 * Create base questions for a session.
 * @param sessionId Identifier of the session.
 * @returns Generated question set.
 * @example
 * ```typescript
 * const questions = createQuestionsBase(sessionId);
 * ```
 */
function createQuestionsBase(sessionId: SessionId): Question[] {
  const nQuestions = 10;
  const nAnswers = 5;
  const vowelList = Object.values(vowels);

  const { questionOptionVowelsById, questionStemVowelIds } =
    buildQuestionOptionVowelsById(vowelList, nQuestions, nAnswers);

  const questionStemVowels = buildQuestionStemVowels(questionStemVowelIds);

  return buildQuestionsForSession(
    questionStemVowels,
    questionOptionVowelsById,
    sessionId,
  );
}

export {
  applySoundIndexes,
  buildSoundMap,
  collectVowelsNeedingSounds,
  createQuestionsBase,
};
