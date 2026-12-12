import { describe, expect, it } from 'vitest';
import { toSupportedLanguage } from './resources';

describe('toSupportedLanguage', () => {
  it.each(['pt', 'pt-PT', 'pt-BR', 'PT-pt'])('uses the Brazilian translation for %s', (code) => {
    expect(toSupportedLanguage(code)).toBe('pt-BR');
  });

  it.each(['en-US', 'es-AR', 'fr'])('leaves %s to i18next', (code) => {
    expect(toSupportedLanguage(code)).toBe(code);
  });
});
