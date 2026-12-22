import type { MatchSummary } from '@gwent/shared';
import { ScrollText, SearchX } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/shared/ui/EmptyState';
import { FilterBar } from '@/shared/ui/FilterBar';
import { HISTORY_FILTERS } from '../data/history';
import type { HistoryFilter } from '../interfaces/history';
import { historyCounts } from '../lib/history';
import { MatchHistoryTable } from './MatchHistoryTable';

interface MatchHistoryProps {
  matches: readonly MatchSummary[];
}

export const MatchHistory = ({ matches }: MatchHistoryProps) => {
  const { t: translate } = useTranslation();
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const visible = matches.filter((match) => filter === 'all' || match.result === filter);

  if (!matches.length) {
    return (
      <EmptyState
        icon={ScrollText}
        title={translate('history.empty')}
        hint={translate('history.emptyHint')}
      />
    );
  }
  return (
    <>
      <FilterBar
        label={translate('history.filtersLabel')}
        filters={HISTORY_FILTERS}
        current={filter}
        counts={historyCounts(matches)}
        renderFilter={(name) => translate(`history.filters.${name}`)}
        onChange={setFilter}
      />
      <div className="page-shelves">
        {visible.length ? (
          <MatchHistoryTable matches={visible} />
        ) : (
          <EmptyState compact icon={SearchX} title={translate('history.emptyFilter')} />
        )}
      </div>
    </>
  );
};
