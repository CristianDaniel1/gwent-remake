import type { MatchSummary } from '@gwent/shared';
import { ScrollText } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { HistoryFilter } from '../interfaces/history';
import { historyCounts } from '../lib/history';
import { HistoryFilterBar } from './HistoryFilterBar';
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
      <div className="flex flex-1 flex-col items-center justify-center gap-[0.6cqw] text-center">
        <ScrollText aria-hidden className="size-[3cqw] text-tan/50" />
        <p className="text-[1.3cqw] text-parchment-dark">{translate('history.empty')}</p>
        <p className="max-w-[40cqw] text-[1cqw] text-tan">{translate('history.emptyHint')}</p>
      </div>
    );
  }
  return (
    <>
      <HistoryFilterBar current={filter} counts={historyCounts(matches)} onChange={setFilter} />
      <div className="page-shelves">
        {visible.length ? (
          <MatchHistoryTable matches={visible} />
        ) : (
          <p className="text-center text-[1.1cqw] text-tan">{translate('history.emptyFilter')}</p>
        )}
      </div>
    </>
  );
};
