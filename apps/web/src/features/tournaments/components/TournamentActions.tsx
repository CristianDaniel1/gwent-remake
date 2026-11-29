import { TOURNAMENT_MIN_PLAYERS, type Tournament } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { useJoinTournament, useLeaveTournament, useStartTournament } from '../api/queries';

interface TournamentActionsProps {
  tournament: Tournament;
  profileId: string;
}

export const TournamentActions = ({ tournament, profileId }: TournamentActionsProps) => {
  const { t: translate } = useTranslation();
  const join = useJoinTournament(tournament.code);
  const leave = useLeaveTournament(tournament.code);
  const start = useStartTournament(tournament.code);
  const isPlayer = tournament.players.some((player) => player.id === profileId);
  const isHost = tournament.hostId === profileId;
  const isFull = tournament.players.length >= tournament.slots;
  const failed = join.isError || leave.isError || start.isError;

  if (tournament.status !== 'open') return null;
  return (
    <div className="flex flex-col items-center gap-[0.5cqw]">
      <div className="flex gap-[1.4cqw]">
        {!isPlayer && (
          <Button
            variant="primary"
            disabled={isFull || join.isPending}
            onClick={() => join.mutate()}
          >
            {translate('tournaments.enter')}
          </Button>
        )}
        {isPlayer && !isHost && (
          <Button disabled={leave.isPending} onClick={() => leave.mutate()}>
            {translate('tournaments.leave')}
          </Button>
        )}
        {isHost && (
          <Button
            variant="primary"
            disabled={tournament.players.length < TOURNAMENT_MIN_PLAYERS || start.isPending}
            onClick={() => start.mutate()}
          >
            {translate('tournaments.start')}
          </Button>
        )}
      </div>
      {isHost && <p className="text-body text-tan">{translate('tournaments.startHint')}</p>}
      {!isPlayer && isFull && <p>{translate('tournaments.full')}</p>}
      {failed && (
        <p role="alert" className="text-danger-light">
          {translate('server.error')}
        </p>
      )}
    </div>
  );
};
