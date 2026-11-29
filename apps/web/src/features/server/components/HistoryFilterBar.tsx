import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { HISTORY_FILTERS } from '../data/history';
import type { HistoryFilter } from '../interfaces/history';

interface HistoryFilterBarProps {
  current: HistoryFilter;
  counts: Record<HistoryFilter, number>;
  onChange: (filter: HistoryFilter) => void;
}

export const HistoryFilterBar = ({ current, counts, onChange }: HistoryFilterBarProps) => {
  const { t: translate } = useTranslation();

  return (
    <div
      role="group"
      aria-label={translate('history.filtersLabel')}
      className="flex justify-center gap-[0.4cqw]"
    >
      {HISTORY_FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={filter === current}
          onClick={() => onChange(filter)}
          className={cn('page-filter', filter === current && 'page-filter-active')}
        >
          {translate(`history.filters.${filter}`)}
          <span aria-hidden className="text-[0.85cqw] text-tan/70">
            {counts[filter]}
          </span>
        </button>
      ))}
    </div>
  );
};
