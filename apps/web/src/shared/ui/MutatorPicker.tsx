import { allMutatorIds } from '@gwent/engine';
import { Check } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { mutatorText } from '@/shared/i18n/mutator-text';
import { cn } from '@/shared/lib/cn';

interface MutatorPickerProps {
  value: readonly string[];
  hint: string;
  onChange: (mutators: string[]) => void;
}

export const MutatorPicker = ({ value, hint, onChange }: MutatorPickerProps) => {
  const { t: translate } = useTranslation();
  const titleId = useId();
  const hintId = useId();
  const toggle = (id: string) =>
    onChange(value.includes(id) ? value.filter((mutator) => mutator !== id) : [...value, id]);

  return (
    <div role="group" aria-labelledby={titleId} aria-describedby={hintId} className="option-group">
      <h3 id={titleId} className="option-title">
        {translate('mutators.title')}
      </h3>
      <p id={hintId} className="option-hint">
        {hint}
      </p>
      <div className="grid w-full grid-cols-2 gap-[0.6cqw] upright:grid-cols-1">
        {allMutatorIds().map((id) => {
          const text = mutatorText(translate, id);
          const enabled = value.includes(id);
          return (
            <label key={id} className={cn('option-toggle', enabled && 'option-toggle-active')}>
              <span className="relative mt-[0.15cqw] flex shrink-0">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={() => toggle(id)}
                  aria-label={text.name}
                  aria-describedby={`${titleId}-${id}`}
                  className="option-check"
                />
                {enabled && (
                  <Check
                    aria-hidden
                    className="pointer-events-none absolute inset-0 m-auto size-[0.8cqw] text-ink"
                  />
                )}
              </span>
              <span className="flex flex-col gap-[0.15cqw] text-left">
                <span className="text-body text-parchment">{text.name}</span>
                <span id={`${titleId}-${id}`} className="text-caption leading-snug text-tan">
                  {text.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
};
