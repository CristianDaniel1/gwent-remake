import { Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { FactionShield } from '@/shared/ui/FactionShield';
import type { AchievementShelfView } from '../interfaces/achievements';
import { unlockedCount } from '../lib/achievement-view';
import { AchievementCard } from './AchievementCard';

interface AchievementShelfProps {
  shelf: AchievementShelfView;
}

export const AchievementShelf = ({ shelf }: AchievementShelfProps) => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
  const { group, achievements } = shelf;
  const title = group === 'general' ? translate('achievements.general') : factionText(group);
  const { unlocked, total } = unlockedCount(achievements);

  return (
    <section aria-label={title} className="flex flex-col gap-[0.8cqw]">
      <h2 className="page-shelf-title">
        {group === 'general' ? (
          <Trophy aria-hidden className="size-[1.4cqw] text-gold" />
        ) : (
          <FactionShield faction={group} className="size-[1.6cqw]" />
        )}
        {title}
        <span className="text-body text-tan/70">
          {unlocked}/{total}
        </span>
      </h2>
      <ul className="grid grid-cols-2 gap-[0.8cqw] upright:grid-cols-1">
        {achievements.map((achievement) => (
          <AchievementCard key={achievement.id} achievement={achievement} />
        ))}
      </ul>
    </section>
  );
};
