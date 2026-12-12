import type ptBR from './locales/pt-BR';

export const SUPPORTED_LANGUAGES = ['pt-BR', 'en', 'es'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const defaultNS = 'common';

/** Translations of pt-BR, the reference language whose keys type every `translate` call. */
export type ReferenceResources = typeof ptBR;

type Namespace = keyof ReferenceResources;

/** Namespaces loaded for every language. */
export const NAMESPACES = ['common', 'cards', 'game'] as const satisfies readonly Namespace[];

/**
 * Loads the translations of each language on demand, so only the languages in use are downloaded.
 */
export const LOCALE_LOADERS: Record<
  Language,
  () => Promise<Record<Namespace, Record<string, unknown>>>
> = {
  'pt-BR': async () => (await import('./locales/pt-BR')).default,
  en: async () => (await import('./locales/en')).default,
  es: async () => (await import('./locales/es')).default,
};

/**
 * Tells whether a value is one of the supported languages.
 *
 * @param value - Value to check.
 * @returns True for a supported language.
 */
export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);

/**
 * Maps a language the browser reports to the closest supported one. Every Portuguese variant
 * (`pt`, `pt-PT`…) uses pt-BR, the only Portuguese translation; other languages are left to
 * i18next, which already reduces `en-US` to `en`.
 *
 * @param language - Language code from the browser.
 * @returns The language code to look up.
 */
export const toSupportedLanguage = (language: string): string =>
  language.toLowerCase().startsWith('pt') ? 'pt-BR' : language;
