import type { MatchSummary } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { HISTORY_COLUMNS } from '../data/history';
import { MatchHistoryRow } from './MatchHistoryRow';

interface MatchHistoryTableProps {
  matches: readonly MatchSummary[];
}

export const MatchHistoryTable = ({ matches }: MatchHistoryTableProps) => {
  const { t: translate, i18n } = useTranslation();
  const dateFormat = new Intl.DateTimeFormat(i18n.resolvedLanguage, {
    dateStyle: 'short',
    timeStyle: 'short',
  });

  return (
    <table className="history-table">
      <thead>
        <tr>
          {HISTORY_COLUMNS.map((column) => (
            <th key={column} className={column === 'replay' ? 'text-right' : 'text-left'}>
              {translate(`history.${column}`)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {matches.map((match) => (
          <MatchHistoryRow
            key={match.id}
            match={match}
            date={dateFormat.format(new Date(match.createdAt))}
          />
        ))}
      </tbody>
    </table>
  );
};
