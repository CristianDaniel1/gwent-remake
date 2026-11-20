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
    <div className="flex flex-col items-center gap-[0.3cqw]">
      <h3 id={titleId} className="text-[0.95cqw] text-gold">
        {translate('cardMode.title')}
      </h3>
      <div role="radiogroup" aria-labelledby={titleId} className="flex gap-[0.4cqw]">
        {CARD_MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={value === mode}
            title={translate(`cardMode.hint.${mode}`)}
            onClick={() => onChange(mode)}
            className={cn(
              'cursor-pointer rounded border px-[0.6cqw] py-[0.15cqw] text-[0.95cqw] transition-colors',
              value === mode
                ? 'border-gold bg-gold/20 text-gold-light'
                : 'border-gold/30 text-parchment hover:border-gold/70',
            )}
          >
            {translate(`cardMode.${mode}`)}
          </button>
        ))}
      </div>
      <p className="max-w-[18cqw] text-[0.8cqw] text-[tan]">
        {value === 'collection' && !hasAccount
          ? translate('cardMode.needAccount')
          : translate(`cardMode.hint.${value}`)}
      </p>
    </div>
  );
};
