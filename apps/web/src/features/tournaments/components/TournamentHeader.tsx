import type { Tournament } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { mutatorText } from '@/shared/i18n/mutator-text';
import { playerName } from '../lib/bracket-view';

interface TournamentHeaderProps {
  tournament: Tournament;
}

export const TournamentHeader = ({ tournament }: TournamentHeaderProps) => {
  const { t: translate } = useTranslation();
  const rules = tournament.mutators.map((id) => mutatorText(translate, id).name);
  const champion = playerName(tournament, tournament.winnerId);

  return (
    <header className="flex flex-col items-center gap-[0.4cqw] text-center">
      <h1 className="text-[2.4cqw] text-gold">{tournament.name}</h1>
      <p className="text-[1.1cqw]">
        {translate('tournaments.codeIs', { code: tournament.code })} ·{' '}
        {translate(`tournaments.status.${tournament.status}`)} ·{' '}
        {translate('tournaments.players', {
          count: tournament.players.length,
          slots: tournament.slots,
        })}
      </p>
      <p className="text-[0.95cqw] text-[tan]">
        {translate(`cardMode.${tournament.cardMode}`)}
        {!!rules.length && ` · ${rules.join(', ')}`}
      </p>
      {champion && (
        <p role="status" className="text-[1.4cqw] text-gold-light">
          {translate('tournaments.champion', { name: champion })}
        </p>
      )}
    </header>
  );
};
