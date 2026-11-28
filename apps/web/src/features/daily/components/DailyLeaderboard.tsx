import type { DailyLeaderboard as DailyLeaderboardData } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { useAccount } from '@/features/server';
import { cn } from '@/shared/lib/cn';
import { formatScore } from '../lib/progress';

interface DailyLeaderboardProps {
  board: DailyLeaderboardData | undefined;
  failed: boolean;
}

export const DailyLeaderboard = ({ board, failed }: DailyLeaderboardProps) => {
  const { t: translate } = useTranslation();
  const { online, checking, profile } = useAccount();

  const content = () => {
    if (checking) return null;
    if (!online) return <p className="text-tan">{translate('daily.leaderboardOffline')}</p>;
    if (failed) return <p role="alert">{translate('server.error')}</p>;
    if (!board) return null;
    if (!board.entries.length) {
      return <p className="text-tan">{translate('daily.leaderboardEmpty')}</p>;
    }
    return (
      <ol className="flex flex-col">
        {board.entries.map((entry) => (
          <li
            key={entry.rank}
            className={cn('daily-rank-row', entry.isYou && 'daily-rank-row-you')}
          >
            <span className="w-[3cqw] font-display text-gold">
              {translate('daily.rank', { rank: entry.rank })}
            </span>
            <span className="flex-1 truncate">{entry.name}</span>
            <span className="font-display text-gold-light">{formatScore(entry.score)}</span>
          </li>
        ))}
      </ol>
    );
  };

  const you = board?.you;
  return (
    <div className="flex w-[36cqw] flex-col gap-[0.8cqw] text-[1.1cqw]">
      {content()}
      {you && !board.entries.some((entry) => entry.isYou) && (
        <p className="text-center text-gold-light">
          {translate('daily.yourRank', { rank: you.rank })}
        </p>
      )}
      {online && !checking && !profile && (
        <p className="text-center text-[1cqw] text-tan">{translate('daily.needProfile')}</p>
      )}
    </div>
  );
};
