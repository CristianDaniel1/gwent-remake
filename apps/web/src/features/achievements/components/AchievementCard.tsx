import { findCardDef } from '@gwent/engine';
import { Check, Crown, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAchievementText } from '@/shared/i18n/useAchievementText';
import { useCardText } from '@/shared/i18n/useCardText';
import { cn } from '@/shared/lib/cn';
import { ProgressMeter } from '@/shared/ui/ProgressMeter';
import type { AchievementView } from '../interfaces/achievements';

interface AchievementCardProps {
  achievement: AchievementView;
}

export const AchievementCard = ({ achievement }: AchievementCardProps) => {
  const { t: translate, i18n } = useTranslation();
  const achievementText = useAchievementText();
  const cardText = useCardText();
  const { id, progress, goal, unlockedAt, reward } = achievement;
  const leader = reward === undefined ? undefined : findCardDef(reward);
  const name = achievementText(id);
  const Icon = leader ? Crown : Trophy;
  const dateFormat = new Intl.DateTimeFormat(i18n.resolvedLanguage, { dateStyle: 'short' });

  return (
    <li
      aria-label={name}
      className={cn('achievement-card', unlockedAt && 'achievement-card-unlocked')}
    >
      <span
        aria-hidden
        className={cn('achievement-medal', unlockedAt && 'achievement-medal-unlocked')}
      >
        <Icon className="size-[1.3cqw] -rotate-45" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-[0.15cqw]">
        <span
          className={cn(
            'font-display text-body-lg leading-tight',
            unlockedAt ? 'text-gold' : 'text-parchment-dark',
          )}
        >
          {name}
        </span>
        <span className="text-small leading-snug text-tan">
          {achievementText(id, 'description')}
        </span>
        {leader && (
          <span className="text-caption text-gold-light/90">
            {translate('achievements.reward', { card: cardText(leader).name })}
          </span>
        )}
      </div>
      {unlockedAt ? (
        <span className="flex w-[7cqw] shrink-0 flex-col items-end gap-[0.15cqw] upright:w-[5.5cqw]">
          <span className="flex items-center gap-[0.3cqw] text-body text-gold">
            <Check aria-hidden className="size-[1cqw]" />
            {translate('achievements.done')}
          </span>
          <span className="text-caption text-tan/70">
            {translate('achievements.unlockedOn', {
              date: dateFormat.format(new Date(unlockedAt)),
            })}
          </span>
        </span>
      ) : (
        <span className="flex w-[7cqw] shrink-0 flex-col items-end gap-[0.35cqw] text-small text-parchment-dark upright:w-[5.5cqw]">
          {translate('achievements.progress', { progress, goal })}
          <ProgressMeter
            label={translate('achievements.progressLabel', { name })}
            value={progress}
            max={goal}
            className="h-[0.35cqw] w-full"
          />
        </span>
      )}
    </li>
  );
};
