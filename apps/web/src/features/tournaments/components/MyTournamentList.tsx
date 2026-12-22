import { ChevronRight, ScrollText, Trophy } from 'lucide-react';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Link } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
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
      {tournaments.isError && <ErrorMessage />}
      {tournaments.data && !tournaments.data.length && (
        <EmptyState compact icon={Trophy} title={translate('tournaments.none')} />
      )}
      <ul className="flex max-h-[16cqw] flex-col gap-[0.4cqw] overflow-y-auto pr-[0.3cqw]">
        {tournaments.data?.map((tournament) => (
          <li key={tournament.code}>
            <Link
              to={ROUTES.tournament(tournament.code)}
              aria-label={translate('tournaments.summary', {
                name: tournament.name,
                code: tournament.code,
                players: tournament.players,
                slots: tournament.slots,
                status: translate(`tournaments.status.${tournament.status}`),
              })}
              className="live-row group border-l-gold/60 text-body hover:text-gold-light upright:flex-wrap"
            >
              <span className="min-w-0 flex-1 truncate text-parchment">{tournament.name}</span>
              <span className="font-mono text-tan">{tournament.code}</span>
              <span className="text-tan tabular-nums">
                {tournament.players}/{tournament.slots}
              </span>
              <span className={cn('tournament-status', `tournament-status-${tournament.status}`)}>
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
