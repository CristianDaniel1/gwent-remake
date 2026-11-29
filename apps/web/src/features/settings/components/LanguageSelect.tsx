import { ChevronDown } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, type Language } from '@/shared/i18n';
import { useSettingsStore } from '../store/settings.store';
import { LANGUAGE_LABELS } from '../data/languages';

export const LanguageSelect = () => {
  const { t: translate, i18n } = useTranslation();
  const setLanguage = useSettingsStore((store) => store.setLanguage);
  const id = useId();

  return (
    <div className="settings-row">
      <label htmlFor={id}>{translate('language')}</label>
      <span className="relative flex items-center">
        <select
          id={id}
          value={i18n.resolvedLanguage}
          onChange={(event) => setLanguage(event.target.value as Language)}
          className="field-select"
        >
          {SUPPORTED_LANGUAGES.map((language) => (
            <option key={language} value={language}>
              {LANGUAGE_LABELS[language]}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-[0.6cqw] size-[1cqw] text-tan"
        />
      </span>
    </div>
  );
};
