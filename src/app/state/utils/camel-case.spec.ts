import { describe, expect, it } from 'vitest';

import { toCamelCase } from './camel-case';

describe(toCamelCase, () => {
  it('converts spaced text', () => {
    expect(toCamelCase('Hello world')).toBe('helloWorld');
  });

  it('converts snake and kebab case', () => {
    expect(toCamelCase('hello_world')).toBe('helloWorld');
    expect(toCamelCase('hello-world')).toBe('helloWorld');
  });
});
