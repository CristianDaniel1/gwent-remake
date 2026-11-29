import type { PlayerStats } from '@gwent/shared';
import { ChartColumnBig } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FactionRecords } from './FactionRecords';
import { StatsOverview } from './StatsOverview';
import { TopCards } from './TopCards';

interface StatsPanelProps {
  stats: PlayerStats;
}

export const StatsPanel = ({ stats }: StatsPanelProps) => {
  const { t: translate } = useTranslation();

  if (!stats.matches) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-[0.6cqw] text-center">
        <ChartColumnBig aria-hidden className="size-[3cqw] text-tan/50" />
        <p className="text-[1.3cqw] text-parchment-dark">{translate('stats.empty')}</p>
        <p className="max-w-[40cqw] text-[1cqw] text-tan">{translate('stats.emptyHint')}</p>
      </div>
    );
  }
  return (
    <>
      <StatsOverview stats={stats} />
      <div className="page-shelves flex-none flex-row items-start gap-[3cqw]">
        <FactionRecords factions={stats.factions} />
        {!!stats.topCards.length && <TopCards cards={stats.topCards} />}
      </div>
    </>
  );
};
