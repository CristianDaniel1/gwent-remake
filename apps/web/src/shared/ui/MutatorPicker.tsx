import { allMutatorIds } from '@gwent/engine';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { mutatorText } from '@/shared/i18n/mutator-text';

interface MutatorPickerProps {
  value: readonly string[];
  hint: string;
  onChange: (mutators: string[]) => void;
}

export const MutatorPicker = ({ value, hint, onChange }: MutatorPickerProps) => {
  const { t: translate } = useTranslation();
  const titleId = useId();
  const toggle = (id: string) =>
    onChange(value.includes(id) ? value.filter((mutator) => mutator !== id) : [...value, id]);

  return (
    <fieldset
      className="flex flex-col items-center gap-[0.3cqw]"
      aria-describedby={`${titleId}-hint`}
    >
      <legend id={titleId} className="text-[0.95cqw] text-gold">
        {translate('mutators.title')}
      </legend>
      <p id={`${titleId}-hint`} className="max-w-[18cqw] text-center text-[0.8cqw] text-[tan]">
        {hint}
      </p>
      <div className="flex max-w-[20cqw] flex-wrap justify-center gap-[0.3cqw]">
        {allMutatorIds().map((id) => {
          const text = mutatorText(translate, id);
          const enabled = value.includes(id);
          return (
            <label
              key={id}
              title={text.description}
              className={cn(
                'flex cursor-pointer items-center gap-[0.25cqw] rounded border px-[0.45cqw] py-[0.1cqw] text-[0.85cqw] transition-colors',
                enabled
                  ? 'border-gold bg-gold/20 text-gold-light'
                  : 'border-gold/30 text-parchment hover:border-gold/70',
              )}
            >
              <input
                type="checkbox"
                checked={enabled}
                onChange={() => toggle(id)}
                className="accent-[goldenrod]"
              />
              {text.name}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};
