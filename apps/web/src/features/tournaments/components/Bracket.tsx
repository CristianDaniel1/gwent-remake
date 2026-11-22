import type { Tournament } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { useGiveWalkover } from '../api/queries';
import { roundNameKey, roundsOf } from '../lib/bracket-view';
import { BracketMatchCard } from './BracketMatchCard';

interface BracketProps {
  tournament: Tournament;
  isHost: boolean;
}

export const Bracket = ({ tournament, isHost }: BracketProps) => {
  const { t: translate } = useTranslation();
  const rounds = roundsOf(tournament.matches);
  const walkover = useGiveWalkover(tournament.code);

  return (
    <div className="flex flex-col items-center gap-[0.6cqw]">
      {walkover.isError && <p role="alert">{translate('server.error')}</p>}
      <div className="flex items-stretch gap-[1.5cqw]">
        {rounds.map((matches, index) => {
          const round = index + 1;
          const title = translate(roundNameKey(round, rounds.length), { round });
          return (
            <section key={round} aria-label={title} className="flex flex-col gap-[0.6cqw]">
              <h2 className="text-center text-[1.1cqw] text-gold">{title}</h2>
              <ul className="flex flex-1 flex-col justify-around gap-[0.6cqw]">
                {matches.map((match) => (
                  <BracketMatchCard
                    key={match.id}
                    match={match}
                    busy={walkover.isPending}
                    {...(isHost && {
                      onWalkover: (winnerId: string) =>
                        walkover.mutate({ matchId: match.id, winnerId }),
                    })}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
};
