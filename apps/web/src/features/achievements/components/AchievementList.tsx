import type { AchievementStatus } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { toAchievementView, unlockedCount } from '../lib/achievement-view';
import { AchievementRow } from './AchievementRow';

interface AchievementListProps {
  achievements: readonly AchievementStatus[];
}

export const AchievementList = ({ achievements }: AchievementListProps) => {
  const { t: translate } = useTranslation();

  return (
    <>
      <p className="text-[1.1cqw] text-gold-light">
        {translate('achievements.count', unlockedCount(achievements))}
      </p>
      <ul className="grid w-[76cqw] grid-cols-2 gap-[0.6cqw]">
        {achievements.map((achievement) => (
          <AchievementRow key={achievement.id} achievement={toAchievementView(achievement)} />
        ))}
      </ul>
    </>
  );
};
