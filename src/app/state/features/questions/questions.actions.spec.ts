import { describe, expect, it } from 'vitest';

import {
  addMany,
  answerQuestion,
  questionsActions,
  selectAnswer,
  updateOptionSoundIndex,
  updateQuestionSoundIndex,
} from './questions.actions';

describe('questions actions', () => {
  it('exports action creators', () => {
    const creators = [
      addMany,
      answerQuestion,
      selectAnswer,
      updateOptionSoundIndex,
      updateQuestionSoundIndex,
    ];

    expect(creators.every(creator => typeof creator === 'function')).toBe(true);
    expect(questionsActions).toBeDefined();
  });
});
