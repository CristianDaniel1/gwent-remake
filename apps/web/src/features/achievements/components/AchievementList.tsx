import type { AchievementStatus } from '@gwent/shared';
import { Trophy } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/shared/ui/EmptyState';
import { FilterBar } from '@/shared/ui/FilterBar';
import { ACHIEVEMENT_FILTERS } from '../data/achievements';
import type { AchievementFilter } from '../interfaces/achievements';
import {
  achievementShelves,
  matchesFilter,
  toAchievementView,
  unlockedCount,
} from '../lib/achievement-view';
import { ProgressMeter } from '@/shared/ui/ProgressMeter';
import { AchievementShelf } from './AchievementShelf';

interface AchievementListProps {
  achievements: readonly AchievementStatus[];
}

export const AchievementList = ({ achievements }: AchievementListProps) => {
  const { t: translate } = useTranslation();
  const [filter, setFilter] = useState<AchievementFilter>('all');
  const { unlocked, total } = unlockedCount(achievements);
  const counts = { all: total, unlocked, locked: total - unlocked };
  const visible = achievements
    .filter((achievement) => matchesFilter(achievement, filter))
    .map(toAchievementView);
  const shelves = achievementShelves(visible);
  const label = translate('achievements.count', { unlocked, total });

  return (
    <>
      <div className="flex items-center gap-[1cqw] upright:flex-col">
        <ProgressMeter label={label} value={unlocked} max={total} />
        <p className="text-body-lg tracking-[0.15em] text-gold-light">{label}</p>
      </div>
      <FilterBar
        label={translate('achievements.filtersLabel')}
        filters={ACHIEVEMENT_FILTERS}
        current={filter}
        counts={counts}
        renderFilter={(name) => translate(`achievements.filters.${name}`)}
        onChange={setFilter}
      />
      <div className="page-shelves">
        {shelves.map((shelf) => (
          <AchievementShelf key={shelf.group} shelf={shelf} />
        ))}
        {!shelves.length && (
          <EmptyState compact icon={Trophy} title={translate('achievements.empty')} />
        )}
      </div>
    </>
  );
};
