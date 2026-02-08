import { describe, expect, it } from 'vitest';

import { ptBR } from './pt-br';

describe('ptBR transcriptions', () => {
  it('provides entries for Brazilian Portuguese', () => {
    expect(ptBR.length).toBeGreaterThan(0);
    expect(ptBR[0]?.symbol).toBe('i');
  });
});
