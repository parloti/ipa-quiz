import type {
  ISODate,
  Option,
  OptionId,
  Question,
  QuestionId,
  Quiz,
  QuizId,
  SessionId,
  State,
  VowelEntity,
} from '@app/models';

import { QuestionElement } from '@app/models';
import { defaultQuizzes, vowels } from '@app/root';
import { identity } from 'ts-brand';
import { describe, expect, it } from 'vitest';

import { denormalizeState, normalizeState } from './state-normalization';

const getFirstVowel = (): VowelEntity => {
  const [vowel] = Object.values(vowels);
  if (vowel === void 0) {
    throw new Error('Expected at least one vowel in fixtures.');
  }

  return vowel;
};

const buildOption = (optionId: OptionId, vowel: VowelEntity): Option => ({
  id: optionId,
  letter: vowel.letter,
  name: vowel.name,
  type: QuestionElement.Letter,
  vowelId: vowel.id,
});

const buildQuestion = (input: {
  answeredDate: ISODate;
  option: Option;
  optionId: OptionId;
  questionId: QuestionId;
  sessionId: SessionId;
  vowel: VowelEntity;
}): Question => ({
  answered: true,
  answeredDate: input.answeredDate,
  id: input.questionId,
  index: 0,
  options: { [input.optionId]: input.option },
  selectedAnswer: input.vowel.id,
  sessionId: input.sessionId,
  type: QuestionElement.Letter,
  vowel: input.vowel,
});

const buildQuiz = (quizId: QuizId, sessionId: SessionId): Quiz => {
  const baseQuiz = (defaultQuizzes as Record<string, Quiz | undefined>)[quizId];
  if (baseQuiz === void 0) {
    throw new Error('Expected quiz fixture.');
  }

  return {
    ...baseQuiz,
    currentSessionId: sessionId,
    id: quizId,
  };
};

const buildState = (): {
  questionId: QuestionId;
  quizId: QuizId;
  sessionId: SessionId;
  state: State;
} => {
  const quizId = identity<QuizId>('quiz-1');
  const sessionId = 'session-00000000-0000-0000-0000-000000000001' as SessionId;
  const questionId =
    'question-00000000-0000-0000-0000-000000000001' as QuestionId;
  const optionId = 'option-00000000-0000-0000-0000-000000000001' as OptionId;
  const isoDate = identity<ISODate>('2024-01-01T00:00:00.000Z');
  const vowel = getFirstVowel();
  const option = buildOption(optionId, vowel);
  const question = buildQuestion({
    answeredDate: isoDate,
    option,
    optionId,
    questionId,
    sessionId,
    vowel,
  });

  const state: State = {
    currentQuizId: quizId,
    questions: { [questionId]: question },
    quizzes: {
      [quizId]: buildQuiz(quizId, sessionId),
    },
    sessions: {
      [sessionId]: {
        creationDate: isoDate,
        currentQuestionIndex: 0,
        id: sessionId,
        quizId,
      },
    },
    version: 1,
  };

  return { questionId, quizId, sessionId, state };
};

describe('state-normalization', () => {
  it('round-trips normalized state', () => {
    const { questionId, quizId, sessionId, state } = buildState();
    const normalized = normalizeState(state);
    const restored = denormalizeState(normalized);

    expect(restored.currentQuizId).toBe(quizId);
    expect(restored.questions[questionId]?.id).toBe(questionId);
    expect(restored.quizzes[quizId]?.id).toBe(quizId);
    expect(restored.sessions[sessionId]?.id).toBe(sessionId);
  });
});
