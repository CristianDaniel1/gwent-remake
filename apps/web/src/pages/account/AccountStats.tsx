import { useTranslation } from 'react-i18next';
import { useAchievements, usePlayerStats, winRate } from '@/features/achievements';
import { useCollection } from '@/features/collection';

export const AccountStats = () => {
  const { t: translate } = useTranslation();
  const stats = usePlayerStats().data;
  const cards = useCollection().data?.cards;
  const achievements = useAchievements().data;
  const unlocked = achievements?.filter((achievement) => !!achievement.unlockedAt).length;
  const items = [
    { key: 'matches', value: stats && String(stats.matches) },
    { key: 'wins', value: stats && String(stats.wins) },
    { key: 'rate', value: stats?.matches ? `${winRate(stats.wins, stats.matches)}%` : undefined },
    { key: 'cards', value: cards && String(cards.length) },
    {
      key: 'achievements',
      value: achievements && `${unlocked}/${achievements.length}`,
    },
  ] as const;

  return (
    <dl
      aria-label={translate('account.statsTitle')}
      className="page-band w-[64cqw] justify-evenly upright:w-full upright:flex-row upright:flex-wrap"
    >
      {items.map((item) => (
        <div key={item.key} className="flex flex-col-reverse items-center gap-[0.3cqw]">
          <dt className="eyebrow">{translate(`account.stats.${item.key}`)}</dt>
          <dd className="font-display text-[2.2cqw] leading-none text-gold-light upright:text-[1.7cqw]">
            {item.value ?? '—'}
          </dd>
        </div>
      ))}
    </dl>
  );
};
