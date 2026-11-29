import type { AchievementStatus } from '@gwent/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AchievementFilter } from '../interfaces/achievements';
import {
  achievementShelves,
  matchesFilter,
  toAchievementView,
  unlockedCount,
} from '../lib/achievement-view';
import { ProgressMeter } from '@/shared/ui/ProgressMeter';
import { AchievementFilterBar } from './AchievementFilterBar';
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
      <div className="flex items-center gap-[1cqw]">
        <ProgressMeter label={label} value={unlocked} max={total} />
        <p className="text-[1.1cqw] tracking-[0.15em] text-gold-light">{label}</p>
      </div>
      <AchievementFilterBar current={filter} counts={counts} onChange={setFilter} />
      <div className="page-shelves">
        {shelves.map((shelf) => (
          <AchievementShelf key={shelf.group} shelf={shelf} />
        ))}
        {!shelves.length && (
          <p className="text-center text-[1.1cqw] text-tan">{translate('achievements.empty')}</p>
        )}
      </div>
    </>
  );
};
