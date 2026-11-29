import type { Tournament } from '@gwent/shared';
import { Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { playerName } from '../lib/bracket-view';

interface BracketTrophyProps {
  tournament: Tournament;
}

export const BracketTrophy = ({ tournament }: BracketTrophyProps) => {
  const { t: translate } = useTranslation();
  const champion = playerName(tournament, tournament.winnerId);

  return (
    <div aria-hidden className="bracket-round w-[11cqw]">
      <p className="bracket-round-title">{translate('tournaments.championLabel')}</p>
      <div className="bracket-slots">
        <div className="bracket-slot bracket-slot-in">
          <div className={cn('bracket-trophy', champion && 'bracket-trophy-won')}>
            <Trophy className={cn('size-[2.4cqw]', champion ? 'text-gold' : 'text-tan/40')} />
            <span
              className={cn(
                'max-w-full truncate font-display',
                champion ? 'text-[1.2cqw] text-gold-light' : 'text-[0.9cqw] text-tan/60 italic',
              )}
            >
              {champion ?? translate('tournaments.trophyPending')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
