import { describe, expect, it } from 'vitest';

import {
  buildUser,
  getRequiredElement,
} from './login.component.spec.utilities';

describe('login.component.spec.utilities', () => {
  it('builds a default verified user and applies overrides', () => {
    const user = buildUser({ isAnonymous: true, uid: 'override-user' });

    expect(user.email).toBe('learner@example.com');
    expect(user.isAnonymous).toBe(true);
    expect(user.uid).toBe('override-user');
  });

  it('returns required elements and throws for missing selectors', () => {
    const host = document.createElement('div');
    const buttonElement = document.createElement('button');

    buttonElement.setAttribute('class', 'target');
    host.append(buttonElement);

    expect(getRequiredElement(host, '.target')).toBe(buttonElement);
    expect(() => getRequiredElement(host, '.missing')).toThrowError(
      'Missing element for selector: .missing',
    );
  });
});
