import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { type CardFilter } from '../interfaces/filters';
import { FILTER_LABELS } from '../data/filters';
import { CARD_FILTERS } from '../data/filters';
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
      className="flex justify-between border-b border-[#5a4a33]/60 pb-[0.3cqw]"
    >
      {CARD_FILTERS.map((filter) => {
        const name = translate(FILTER_LABELS[filter] as never) as unknown as string;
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
              'relative flex cursor-pointer items-center justify-center px-[0.4cqw] py-[0.2cqw] text-[#6b573b] transition-colors hover:text-[#a8916a]',
              isActive &&
                'text-parchment-dark drop-shadow-[0_0_0.3cqw_rgba(255,216,100,0.35)] hover:text-parchment-dark',
            )}
          >
            <FilterIcon filter={filter} className="size-[1.9cqw]" />
            {isActive && (
              <span
                aria-hidden
                className="absolute inset-x-[10%] -bottom-[0.35cqw] h-[0.2cqw] rounded-full bg-[#c98a2e]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
