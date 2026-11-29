import { CARD_MODES, type CardMode } from '@gwent/shared';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';

interface CardModeChoiceProps {
  value: CardMode;
  hasAccount: boolean;
  onChange: (mode: CardMode) => void;
}

export const CardModeChoice = ({ value, hasAccount, onChange }: CardModeChoiceProps) => {
  const { t: translate } = useTranslation();
  const titleId = useId();

  return (
    <div className="option-group">
      <h3 id={titleId} className="option-title">
        {translate('cardMode.title')}
      </h3>
      <div role="radiogroup" aria-labelledby={titleId} className="option-choices">
        {CARD_MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={value === mode}
            onClick={() => onChange(mode)}
            className={cn('option-choice', value === mode && 'option-choice-active')}
          >
            {translate(`cardMode.${mode}`)}
          </button>
        ))}
      </div>
      <p className="option-hint">
        {value === 'collection' && !hasAccount
          ? translate('cardMode.needAccount')
          : translate(`cardMode.hint.${value}`)}
      </p>
    </div>
  );
};
