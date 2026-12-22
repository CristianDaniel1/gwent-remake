import { useId, type ReactNode } from 'react';
import { selectWithArrows } from '../lib/arrow-selection';
import { cn } from '../lib/cn';

interface ChoiceGroupProps<T extends string | number> {
  title: string;
  options: readonly T[];
  value: T;
  renderOption: (option: T) => ReactNode;
  onChange: (option: T) => void;
  hint?: string;
}

export const ChoiceGroup = <T extends string | number>({
  title,
  options,
  value,
  renderOption,
  onChange,
  hint,
}: ChoiceGroupProps<T>) => {
  const titleId = useId();

  return (
    <div className="option-group">
      <h3 id={titleId} className="option-title">
        {title}
      </h3>
      <div
        role="radiogroup"
        aria-labelledby={titleId}
        onKeyDown={(event) => selectWithArrows(event, options, value, onChange)}
        className="option-choices"
      >
        {options.map((option) => {
          const isSelected = option === value;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onChange(option)}
              className={cn('option-choice', isSelected && 'option-choice-active')}
            >
              {renderOption(option)}
            </button>
          );
        })}
      </div>
      {hint && <p className="option-hint">{hint}</p>}
    </div>
  );
};
