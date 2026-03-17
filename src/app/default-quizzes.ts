import { identity } from 'ts-brand';

import type { ISODate, Quiz, QuizId, VowelId } from './models';

import { vowels } from './vowels';

const defaultQuizzes: Record<QuizId, Quiz> = {
  [identity<QuizId>('quiz-1')]: {
    creationDate: identity<ISODate>('2024-01-01T00:00:00.000Z'),
    description:
      'Learn the International Phonetic Alphabet (IPA) symbols for vowels.',
    id: identity('quiz-1'),
    name: 'IPA Vowels',
    vowels: Object.keys(vowels) as VowelId[],
  } satisfies Quiz,
  [identity<QuizId>('quiz-2')]: {
    creationDate: identity<ISODate>('2024-01-01T00:00:00.000Z'),
    description:
      'Learn the International Phonetic Alphabet (IPA) symbols for consonants.',
    id: identity('quiz-2'),
    name: 'IPA Consonants',
    vowels: [],
  } satisfies Quiz,
};

export { defaultQuizzes };
