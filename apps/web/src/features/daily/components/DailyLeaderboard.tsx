import { useTranslation } from 'react-i18next';
import { useDailyLeaderboard, useProfile, useServerStatus } from '@/features/server';
import { cn } from '@/shared/lib/cn';
import { formatScore } from '../lib/progress';

interface DailyLeaderboardProps {
  date: string;
}

export const DailyLeaderboard = ({ date }: DailyLeaderboardProps) => {
  const { t: translate } = useTranslation();
  const { online, checking } = useServerStatus();
  const profile = useProfile();
  const board = useDailyLeaderboard(date);

  const content = () => {
    if (checking) return null;
    if (!online) return <p className="text-[tan]">{translate('daily.leaderboardOffline')}</p>;
    if (board.isError) return <p role="alert">{translate('server.error')}</p>;
    if (!board.data) return null;
    if (!board.data.entries.length) {
      return <p className="text-[tan]">{translate('daily.leaderboardEmpty')}</p>;
    }
    return (
      <ol className="flex flex-col gap-[0.2cqw]">
        {board.data.entries.map((entry) => (
          <li
            key={entry.rank}
            className={cn('flex justify-between gap-[1cqw]', entry.isYou && 'text-gold-light')}
          >
            <span>
              {translate('daily.rank', { rank: entry.rank })} {entry.name}
            </span>
            <span>{formatScore(entry.score)}</span>
          </li>
        ))}
      </ol>
    );
  };

  const you = board.data?.you;
  return (
    <section
      aria-labelledby="daily-leaderboard"
      className="flex w-[30cqw] flex-col gap-[0.5cqw] rounded border border-gold/30 bg-ink/70 p-[0.8cqw] text-[1cqw]"
    >
      <h2 id="daily-leaderboard" className="text-[1.15cqw] text-gold">
        {translate('daily.leaderboard')}
      </h2>
      {content()}
      {you && !board.data?.entries.some((entry) => entry.isYou) && (
        <p className="text-gold-light">{translate('daily.yourRank', { rank: you.rank })}</p>
      )}
      {online && !profile && (
        <p className="text-[0.9cqw] text-[tan]">{translate('daily.needProfile')}</p>
      )}
    </section>
  );
};
