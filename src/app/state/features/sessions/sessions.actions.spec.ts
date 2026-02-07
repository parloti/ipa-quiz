import { describe, expect, it } from 'vitest';

import {
  addSession,
  goToNewSession,
  nextQuestion,
  previousQuestion,
  sessionsActions,
} from './sessions.actions';

describe('sessions actions', () => {
  it('exports action creators', () => {
    expect(addSession).toBeTypeOf('function');
    expect(goToNewSession).toBeTypeOf('function');
    expect(nextQuestion).toBeTypeOf('function');
    expect(previousQuestion).toBeTypeOf('function');
    expect(sessionsActions).toBeDefined();
  });
});
