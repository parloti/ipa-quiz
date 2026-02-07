import { describe, expect, it } from 'vitest';

import {
  addQuiz,
  createQuizSession,
  openQuiz,
  openSession,
  practiceOpened,
  quizzesActions,
} from './quizzes.actions';

describe('quizzes actions', () => {
  it('exports action creators', () => {
    const creators = [
      addQuiz,
      createQuizSession,
      openQuiz,
      openSession,
      practiceOpened,
    ];

    expect(creators.every(creator => typeof creator === 'function')).toBe(true);
    expect(quizzesActions).toBeDefined();
  });
});
