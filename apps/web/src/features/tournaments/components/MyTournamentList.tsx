import { ChevronRight, ScrollText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { cn } from '@/shared/lib/cn';
import { useMyTournaments } from '../api/queries';

export const MyTournamentList = () => {
  const { t: translate } = useTranslation();
  const tournaments = useMyTournaments();

  return (
    <section
      aria-labelledby="my-tournaments"
      className="lobby-card items-stretch gap-[0.7cqw] text-left"
    >
      <h2
        id="my-tournaments"
        className="lobby-card-title flex items-center justify-center gap-[0.5cqw]"
      >
        <ScrollText aria-hidden className="size-[1.4cqw]" />
        {translate('tournaments.mine')}
      </h2>
      {tournaments.isError && <p role="alert">{translate('server.error')}</p>}
      {tournaments.data && !tournaments.data.length && (
        <p className="py-[0.6cqw] text-center text-[1cqw] text-tan/80">
          {translate('tournaments.none')}
        </p>
      )}
      <ul className="flex max-h-[16cqw] flex-col gap-[0.4cqw] overflow-y-auto pr-[0.3cqw]">
        {tournaments.data?.map((tournament) => (
          <li key={tournament.code}>
            <Link
              to={`/tournaments/${tournament.code}`}
              aria-label={translate('tournaments.summary', {
                name: tournament.name,
                code: tournament.code,
                players: tournament.players,
                slots: tournament.slots,
                status: translate(`tournaments.status.${tournament.status}`),
              })}
              className="live-row group border-l-gold/60 text-[1cqw] hover:text-gold-light"
            >
              <span className="min-w-0 flex-1 truncate text-parchment">{tournament.name}</span>
              <span className="font-mono text-tan">{tournament.code}</span>
              <span className="text-tan tabular-nums">
                {tournament.players}/{tournament.slots}
              </span>
              <span
                className={cn(
                  'tournament-status',
                  `tournament-status-${tournament.status}`,
                  'text-[0.65cqw]',
                )}
              >
                {translate(`tournaments.status.${tournament.status}`)}
              </span>
              <ChevronRight
                aria-hidden
                className="size-[1cqw] text-tan/70 transition-transform group-hover:translate-x-[0.2cqw]"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
