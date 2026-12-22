import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

interface FilterBarProps<T extends string> {
  label: string;
  filters: readonly T[];
  current: T;
  counts: Record<T, number>;
  renderFilter: (filter: T) => ReactNode;
  onChange: (filter: T) => void;
}

export const FilterBar = <T extends string>({
  label,
  filters,
  current,
  counts,
  renderFilter,
  onChange,
}: FilterBarProps<T>) => (
  <div role="group" aria-label={label} className="flex flex-wrap justify-center gap-[0.4cqw]">
    {filters.map((filter) => (
      <button
        key={filter}
        type="button"
        aria-pressed={filter === current}
        onClick={() => onChange(filter)}
        className={cn('page-filter', filter === current && 'page-filter-active')}
      >
        {renderFilter(filter)}
        <span aria-hidden className="text-small text-tan/70">
          {counts[filter]}
        </span>
      </button>
    ))}
  </div>
);
