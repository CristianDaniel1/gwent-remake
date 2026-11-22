import { findCardDef } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { useAchievementText } from '@/shared/i18n/useAchievementText';
import { useCardText } from '@/shared/i18n/useCardText';
import { cn } from '@/shared/lib/cn';
import { FactionShield } from '@/shared/ui/FactionShield';
import type { AchievementView } from '../interfaces/achievements';

interface AchievementRowProps {
  achievement: AchievementView;
}

export const AchievementRow = ({ achievement }: AchievementRowProps) => {
  const { t: translate } = useTranslation();
  const achievementText = useAchievementText();
  const cardText = useCardText();
  const { id, progress, goal, unlockedAt, faction, reward } = achievement;
  const leader = reward === undefined ? undefined : findCardDef(reward);
  const name = achievementText(id);

  return (
    <li
      aria-label={name}
      className={cn(
        'flex items-center gap-[0.8cqw] rounded border bg-ink/70 px-[0.9cqw] py-[0.5cqw]',
        unlockedAt ? 'border-gold/70' : 'border-gold/20 opacity-80',
      )}
    >
      {faction ? (
        <FactionShield faction={faction} className="size-[1.8cqw] shrink-0" />
      ) : (
        <span aria-hidden className="size-[1.8cqw] shrink-0" />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <span className={cn('text-[1.05cqw]', unlockedAt ? 'text-gold' : 'text-gold-light')}>
          {name}
        </span>
        <span className="text-[0.85cqw] text-[tan]">{achievementText(id, 'description')}</span>
        {leader && (
          <span className="text-[0.8cqw]">
            {translate('achievements.reward', { card: cardText(leader).name })}
          </span>
        )}
      </div>
      {unlockedAt ? (
        <span className="text-[0.95cqw] text-lime-300">{translate('achievements.done')}</span>
      ) : (
        <span className="flex w-[7cqw] flex-col items-end gap-[0.2cqw] text-[0.85cqw]">
          {translate('achievements.progress', { progress, goal })}
          <progress
            value={progress}
            max={goal}
            aria-label={translate('achievements.progressLabel', { name })}
            className="h-[0.4cqw] w-full accent-gold"
          />
        </span>
      )}
    </li>
  );
};
