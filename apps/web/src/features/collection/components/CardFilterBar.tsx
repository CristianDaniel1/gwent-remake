import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { CARD_FILTERS } from '../data/collection';
import { useCardGroupText } from '../hooks/useCardGroupText';
import type { CardFilter } from '../interfaces/collection';
import { CardGroupIcon } from './CardGroupIcon';

interface CardFilterBarProps {
  current: CardFilter;
  counts: Record<CardFilter, number>;
  onChange: (filter: CardFilter) => void;
}

export const CardFilterBar = ({ current, counts, onChange }: CardFilterBarProps) => {
  const { t: translate } = useTranslation();
  const groupText = useCardGroupText();

  return (
    <div
      role="group"
      aria-label={translate('collection.groups')}
      className="flex flex-wrap justify-center gap-[0.4cqw]"
    >
      {CARD_FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={filter === current}
          onClick={() => onChange(filter)}
          className={cn('collection-filter', filter === current && 'collection-filter-active')}
        >
          <CardGroupIcon filter={filter} className="size-[1.5cqw]" />
          {groupText(filter)}
          <span aria-hidden className="text-[0.85cqw] text-tan/70">
            {counts[filter]}
          </span>
        </button>
      ))}
    </div>
  );
};
