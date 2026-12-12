import i18n, { type BackendModule } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import {
  defaultNS,
  isLanguage,
  LOCALE_LOADERS,
  NAMESPACES,
  SUPPORTED_LANGUAGES,
  toSupportedLanguage,
  type Language,
} from './resources';

export { isLanguage, SUPPORTED_LANGUAGES, type Language } from './resources';

const localeBackend: BackendModule = {
  type: 'backend',
  callbackApi: true,
  init: () => {},
  read: (language, namespace, callback) => {
    if (!isLanguage(language)) return callback(null, {});
    LOCALE_LOADERS[language]()
      .then((namespaces) => callback(null, namespaces[namespace as keyof typeof namespaces]))
      .catch((error: unknown) => callback(error instanceof Error ? error : String(error), null));
  },
};

/**
 * Starts i18next and downloads the translations of the language in use (and its fallbacks).
 *
 * @param language - Language chosen in the settings; without it, the browser's language is used.
 * @returns Resolves once the translations are loaded.
 */
export const initI18n = async (language?: Language | null): Promise<void> => {
  await i18n
    .use(localeBackend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      ...(language && { lng: language }),
      ns: NAMESPACES,
      defaultNS,
      supportedLngs: SUPPORTED_LANGUAGES,
      fallbackLng: { es: ['en'], default: ['pt-BR'] },
      interpolation: { escapeValue: false },
      detection: {
        order: ['navigator'],
        caches: [],
        convertDetectedLanguage: toSupportedLanguage,
      },
    });
};

export default i18n;
