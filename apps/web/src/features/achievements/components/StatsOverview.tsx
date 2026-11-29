import type { PlayerStats } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { winRate } from '../lib/achievement-view';

interface StatsOverviewProps {
  stats: PlayerStats;
}

export const StatsOverview = ({ stats }: StatsOverviewProps) => {
  const { t: translate, i18n } = useTranslation();
  const decimal = new Intl.NumberFormat(i18n.resolvedLanguage, { maximumFractionDigits: 1 });
  const items = [
    { label: translate('stats.matches'), value: String(stats.matches) },
    { label: translate('stats.wins'), value: String(stats.wins) },
    { label: translate('stats.losses'), value: String(stats.losses) },
    { label: translate('stats.draws'), value: String(stats.draws) },
    { label: translate('stats.rate'), value: `${winRate(stats.wins, stats.matches)}%` },
    { label: translate('stats.roundsPerMatch'), value: decimal.format(stats.averageRounds) },
    { label: translate('stats.cardsPerMatch'), value: decimal.format(stats.averageCardsPlayed) },
  ];

  return (
    <dl aria-label={translate('stats.overview')} className="page-band justify-evenly">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col-reverse items-center gap-[0.3cqw]">
          <dt className="text-[0.8cqw] tracking-[0.15em] whitespace-nowrap text-tan/80 uppercase">
            {item.label}
          </dt>
          <dd className="font-display text-[2cqw] leading-none text-gold-light">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
};
