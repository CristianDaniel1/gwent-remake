import type { Tournament } from '@gwent/shared';
import { Crown, Trophy, UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { eliminatedIds } from '../lib/bracket-view';
import { PlayerCrest } from './PlayerCrest';

interface PlayerListProps {
  tournament: Tournament;
}

export const PlayerList = ({ tournament }: PlayerListProps) => {
  const { t: translate } = useTranslation();
  const eliminated = eliminatedIds(tournament.matches);
  const freeSlots = tournament.status === 'open' ? tournament.slots - tournament.players.length : 0;

  return (
    <section aria-labelledby="tournament-players" className="flex w-full flex-col gap-[0.6cqw]">
      <h2 id="tournament-players" className="option-title">
        {translate('tournaments.playerList')}
      </h2>
      <ul className="grid grid-cols-2 gap-[0.4cqw]">
        {tournament.players.map((player) => {
          const isHost = player.id === tournament.hostId;
          const isChampion = player.id === tournament.winnerId;
          const isOut = eliminated.has(player.id);
          return (
            <li
              key={player.id}
              aria-label={[
                isHost ? translate('tournaments.host', { name: player.name }) : player.name,
                isChampion && translate('tournaments.championLabel'),
                isOut && translate('tournaments.eliminated'),
              ]
                .filter(Boolean)
                .join(', ')}
              className={cn(
                'player-chip',
                isOut && 'player-chip-out',
                isChampion && 'player-chip-champion',
              )}
            >
              <PlayerCrest name={player.name} />
              <span className="min-w-0 flex-1 truncate">{player.name}</span>
              {isHost && (
                <span title={translate('tournaments.hostBadge')} className="shrink-0">
                  <Crown aria-hidden className="size-[1cqw] text-gold" />
                </span>
              )}
              {isChampion && <Trophy aria-hidden className="size-[1cqw] shrink-0 text-gold" />}
            </li>
          );
        })}
        {Array.from({ length: freeSlots }, (_, index) => (
          <li key={`free-${index}`} className="player-chip player-chip-free">
            <UserPlus aria-hidden className="size-[1.1cqw] shrink-0" />
            {translate('tournaments.freeSlot')}
          </li>
        ))}
      </ul>
    </section>
  );
};
