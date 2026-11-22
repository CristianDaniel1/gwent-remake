import type { Tournament } from '@gwent/shared';
import { useTranslation } from 'react-i18next';

interface PlayerListProps {
  tournament: Tournament;
}

export const PlayerList = ({ tournament }: PlayerListProps) => {
  const { t: translate } = useTranslation();

  return (
    <section aria-labelledby="tournament-players" className="flex flex-col items-center">
      <h2 id="tournament-players" className="text-[1.2cqw] text-gold">
        {translate('tournaments.playerList')}
      </h2>
      <ul className="flex flex-wrap justify-center gap-x-[1.2cqw] text-[1.05cqw]">
        {tournament.players.map((player) => (
          <li key={player.id}>
            {player.id === tournament.hostId
              ? translate('tournaments.host', { name: player.name })
              : player.name}
          </li>
        ))}
      </ul>
    </section>
  );
};
