import type { TournamentMatch, TournamentPlayer } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';

interface BracketMatchCardProps {
  match: TournamentMatch;
  /** Gives the match to a player; only the host gets it. */
  onWalkover?: (winnerId: string) => void;
  busy: boolean;
}

export const BracketMatchCard = ({ match, onWalkover, busy }: BracketMatchCardProps) => {
  const { t: translate } = useTranslation();
  const players = [match.playerA, match.playerB];
  const label = translate('tournaments.matchLabel', {
    a: match.playerA?.name ?? '?',
    b: match.playerB?.name ?? '?',
  });

  const playerLine = (player: TournamentPlayer | undefined, index: number) => (
    <li
      key={player?.id ?? index}
      className={cn(
        'truncate',
        match.winnerId && player?.id === match.winnerId && 'text-gold-light',
        match.winnerId && player?.id !== match.winnerId && 'text-parchment/50 line-through',
      )}
    >
      {player?.name ?? translate(match.decidedBy === 'bye' ? 'tournaments.bye' : 'tournaments.tbd')}
    </li>
  );

  return (
    <li
      aria-label={label}
      className="flex w-[13cqw] flex-col gap-[0.2cqw] rounded border border-gold/30 bg-ink/80 px-[0.6cqw] py-[0.4cqw] text-[0.95cqw]"
    >
      <ul>{players.map(playerLine)}</ul>
      <p className="text-[0.8cqw] text-[tan]">
        {translate(`tournaments.matchStatus.${match.decidedBy ?? match.status}`)}
      </p>
      {onWalkover && match.status === 'ready' && (
        <div className="flex flex-wrap gap-[0.3cqw]">
          {players.map(
            (player) =>
              player && (
                <button
                  key={player.id}
                  type="button"
                  disabled={busy}
                  onClick={() => onWalkover(player.id)}
                  className="cursor-pointer rounded border border-gold/30 px-[0.3cqw] text-[0.75cqw] hover:border-gold"
                >
                  {translate('tournaments.walkoverTo', { name: player.name })}
                </button>
              ),
          )}
        </div>
      )}
    </li>
  );
};
