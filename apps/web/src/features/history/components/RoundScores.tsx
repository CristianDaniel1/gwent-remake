import type { MatchSummary } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { ROUND_CHIP_STYLES } from '../constants/styles';
import { roundsFromSide } from '../lib/history';

interface RoundScoresProps {
  match: MatchSummary;
}

export const RoundScores = ({ match }: RoundScoresProps) => {
  const { t: translate } = useTranslation();

  return (
    <ol aria-label={translate('history.roundsLabel')} className="flex gap-[0.4cqw]">
      {roundsFromSide(match).map(({ round, you, opponent, outcome }) => (
        <li
          key={round}
          aria-label={translate('history.roundLabel', { round, you, opponent })}
          className={cn('round-chip', ROUND_CHIP_STYLES[outcome])}
        >
          {you}–{opponent}
        </li>
      ))}
    </ol>
  );
};
