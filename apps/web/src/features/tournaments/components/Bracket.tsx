import type { Tournament } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { useGiveWalkover } from '../api/queries';
import { roundNameKey, roundsOf } from '../lib/bracket-view';
import { BracketMatchCard } from './BracketMatchCard';
import { BracketTrophy } from './BracketTrophy';

interface BracketProps {
  tournament: Tournament;
  profileId?: string | undefined;
}

export const Bracket = ({ tournament, profileId }: BracketProps) => {
  const { t: translate } = useTranslation();
  const rounds = roundsOf(tournament.matches);
  const walkover = useGiveWalkover(tournament.code);
  const isHost = !!profileId && profileId === tournament.hostId;

  return (
    <div className="flex flex-col items-center gap-[0.6cqw] upright:items-start upright:overflow-x-auto upright:pb-[1cqw]">
      {walkover.isError && (
        <p role="alert" className="text-danger-light">
          {translate('server.error')}
        </p>
      )}
      <div className="bracket">
        {rounds.map((matches, index) => {
          const round = index + 1;
          const title = translate(roundNameKey(round, rounds.length), { round });
          return (
            <section key={round} aria-label={title} className="bracket-round">
              <h2 className="bracket-round-title">{title}</h2>
              <ul className="bracket-slots">
                {matches.map((match) => (
                  <li
                    key={match.id}
                    aria-label={translate('tournaments.matchLabel', {
                      a: match.playerA?.name ?? '?',
                      b: match.playerB?.name ?? '?',
                    })}
                    className={cn(
                      'bracket-slot bracket-slot-out',
                      round > 1 && 'bracket-slot-in',
                      !!match.winnerId && 'bracket-slot-decided',
                    )}
                  >
                    <BracketMatchCard
                      match={match}
                      profileId={profileId}
                      busy={walkover.isPending}
                      {...(isHost && {
                        onWalkover: (winnerId: string) =>
                          walkover.mutate({ matchId: match.id, winnerId }),
                      })}
                    />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <BracketTrophy tournament={tournament} />
      </div>
    </div>
  );
};
