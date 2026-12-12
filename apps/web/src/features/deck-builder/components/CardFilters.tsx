import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { translateKey } from '@/shared/i18n/translate-key';
import type { CardFilter } from '../interfaces/filters';
import { FILTER_LABELS, CARD_FILTERS } from '../data/filters';
import { FilterIcon } from './FilterIcon';

interface CardFiltersProps {
  label: string;
  value: CardFilter;
  onChange: (filter: CardFilter) => void;
}

export const CardFilters = ({ label, value, onChange }: CardFiltersProps) => {
  const { t: translate } = useTranslation('game');
  return (
    <div
      role="group"
      aria-label={label}
      className="flex justify-between border-b border-edge pb-[0.3cqw]"
    >
      {CARD_FILTERS.map((filter) => {
        const name = translateKey(translate, FILTER_LABELS[filter]);
        const isActive = value === filter;
        return (
          <button
            key={filter}
            type="button"
            aria-pressed={isActive}
            aria-label={name}
            title={name}
            onClick={() => onChange(filter)}
            className={cn(
              'relative flex cursor-pointer items-center justify-center px-[0.4cqw] py-[0.2cqw] text-tan/45 transition-colors hover:text-tan/80',
              isActive &&
                'text-parchment-dark drop-shadow-[0_0_0.3cqw_--alpha(var(--color-gold)/35%)] hover:text-parchment-dark',
            )}
          >
            <FilterIcon filter={filter} className="size-[1.9cqw]" />
            {isActive && (
              <span
                aria-hidden
                className="absolute inset-x-[10%] -bottom-[0.35cqw] h-[0.2cqw] rounded-full bg-ember"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
