import { useTranslation } from 'react-i18next';
import { useAchievements, useCollection, usePlayerStats } from '../api/queries';
import { winRateText } from '../lib/account-stats';

export const AccountStats = () => {
  const { t: translate } = useTranslation();
  const stats = usePlayerStats().data;
  const cards = useCollection().data?.cards;
  const achievements = useAchievements().data;
  const unlocked = achievements?.filter((achievement) => !!achievement.unlockedAt).length;
  const items = [
    { key: 'matches', value: stats && String(stats.matches) },
    { key: 'wins', value: stats && String(stats.wins) },
    { key: 'rate', value: stats && winRateText(stats) },
    { key: 'cards', value: cards && String(cards.length) },
    {
      key: 'achievements',
      value: achievements && `${unlocked}/${achievements.length}`,
    },
  ] as const;

  return (
    <dl aria-label={translate('account.statsTitle')} className="page-band w-[64cqw] justify-evenly">
      {items.map((item) => (
        <div key={item.key} className="flex flex-col-reverse items-center gap-[0.3cqw]">
          <dt className="text-[0.8cqw] tracking-[0.15em] whitespace-nowrap text-tan/80 uppercase">
            {translate(`account.stats.${item.key}`)}
          </dt>
          <dd className="font-display text-[2.2cqw] leading-none text-gold-light">
            {item.value ?? '—'}
          </dd>
        </div>
      ))}
    </dl>
  );
};
