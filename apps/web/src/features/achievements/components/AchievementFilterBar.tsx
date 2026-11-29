import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { ACHIEVEMENT_FILTERS } from '../data/achievements';
import type { AchievementFilter } from '../interfaces/achievements';

interface AchievementFilterBarProps {
  current: AchievementFilter;
  counts: Record<AchievementFilter, number>;
  onChange: (filter: AchievementFilter) => void;
}

export const AchievementFilterBar = ({ current, counts, onChange }: AchievementFilterBarProps) => {
  const { t: translate } = useTranslation();

  return (
    <div
      role="group"
      aria-label={translate('achievements.filtersLabel')}
      className="flex justify-center gap-[0.4cqw]"
    >
      {ACHIEVEMENT_FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={filter === current}
          onClick={() => onChange(filter)}
          className={cn('page-filter', filter === current && 'page-filter-active')}
        >
          {translate(`achievements.filters.${filter}`)}
          <span aria-hidden className="text-[0.85cqw] text-tan/70">
            {counts[filter]}
          </span>
        </button>
      ))}
    </div>
  );
};
