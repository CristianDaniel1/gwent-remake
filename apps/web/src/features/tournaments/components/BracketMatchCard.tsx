import type { TournamentMatch, TournamentPlayer } from '@gwent/shared';
import { Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { PlayerCrest } from './PlayerCrest';

interface BracketMatchCardProps {
  match: TournamentMatch;
  /** Signed-in account, to mark its own match. */
  profileId?: string | undefined;
  /** Gives the match to a player; only the host gets it. */
  onWalkover?: (winnerId: string) => void;
  busy: boolean;
}

const playerClass = (match: TournamentMatch, player?: TournamentPlayer) => {
  if (!player) return 'bracket-player-empty';
  if (!match.winnerId) return undefined;
  return player.id === match.winnerId ? 'bracket-player-winner' : 'bracket-player-loser';
};

export const BracketMatchCard = ({ match, profileId, onWalkover, busy }: BracketMatchCardProps) => {
  const { t: translate } = useTranslation();
  const players = [match.playerA, match.playerB];
  const isMine = !!profileId && players.some((player) => player?.id === profileId);
  const emptyName = translate(match.decidedBy === 'bye' ? 'tournaments.bye' : 'tournaments.tbd');

  return (
    <div
      className={cn(
        'bracket-card',
        match.status === 'ready' && 'bracket-card-ready',
        isMine && 'bracket-card-mine',
      )}
    >
      {players.map((player, index) => (
        <div key={player?.id ?? index} className={cn('bracket-player', playerClass(match, player))}>
          {player && <PlayerCrest name={player.name} />}
          <span className="min-w-0 flex-1 truncate">{player?.name ?? emptyName}</span>
          {player?.id === profileId && (
            <span className="text-[0.75cqw] tracking-[0.1em] text-gold uppercase">
              {translate('tournaments.you')}
            </span>
          )}
          {player && player.id === match.winnerId && (
            <>
              <span className="sr-only">{translate('tournaments.winner')}</span>
              <Trophy aria-hidden className="size-[1cqw] shrink-0 text-gold" />
            </>
          )}
        </div>
      ))}
      {(match.status !== 'finished' || match.decidedBy) && (
        <p className="flex items-center gap-[0.3cqw] border-t border-white/8 px-[0.6cqw] py-[0.3cqw] text-[0.75cqw] tracking-[0.1em] text-tan uppercase">
          {match.status === 'ready' && (
            <span aria-hidden className="size-[0.45cqw] animate-pulse rounded-full bg-[#f0a030]" />
          )}
          {translate(`tournaments.matchStatus.${match.decidedBy ?? match.status}`)}
        </p>
      )}
      {onWalkover && match.status === 'ready' && (
        <div className="flex flex-wrap gap-[0.3cqw] px-[0.6cqw] pb-[0.4cqw]">
          {players.map(
            (player) =>
              player && (
                <button
                  key={player.id}
                  type="button"
                  disabled={busy}
                  onClick={() => onWalkover(player.id)}
                  className="cursor-pointer rounded-[0.2cqw] border border-tan/30 px-[0.4cqw] py-[0.05cqw] text-[0.72cqw] text-tan transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {translate('tournaments.walkoverTo', { name: player.name })}
                </button>
              ),
          )}
        </div>
      )}
    </div>
  );
};
