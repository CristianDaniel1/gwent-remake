import type { PlayerStats } from '@gwent/shared';
import { ChartColumnBig } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/shared/ui/EmptyState';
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
      <EmptyState
        icon={ChartColumnBig}
        title={translate('stats.empty')}
        hint={translate('stats.emptyHint')}
      />
    );
  }
  return (
    <>
      <StatsOverview stats={stats} />
      <div className="page-shelves flex-none flex-row items-start gap-[3cqw] upright:flex-1 upright:flex-col upright:items-stretch">
        <FactionRecords factions={stats.factions} />
        {!!stats.topCards.length && <TopCards cards={stats.topCards} />}
      </div>
    </>
  );
};
