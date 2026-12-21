import { deckStats, type DeckList } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { assets } from '@/shared/lib/assets';
import { cn } from '@/shared/lib/cn';
import { CHALLENGE_DECK_STATS } from '../data/deck-stats';
import { DuelSide } from './DuelSide';

interface DeckComparisonProps {
  you: DeckList;
  opponent: DeckList;
}

const valueClass = (value: number, other: number) =>
  cn('duel-value', value > other && 'duel-value-higher');

export const DeckComparison = ({ you, opponent }: DeckComparisonProps) => {
  const { t: translate } = useTranslation();
  const yourStats = deckStats(you);
  const opponentStats = deckStats(opponent);

  return (
    <table aria-label={translate('daily.comparison')} className="duel-table">
      <thead>
        <tr>
          <th scope="col">
            <DuelSide title={translate('daily.you')} deck={you} />
          </th>
          <td>
            <span aria-hidden className="daily-versus">
              {translate('daily.versus')}
            </span>
          </td>
          <th scope="col">
            <DuelSide title={translate('daily.opponent')} deck={opponent} />
          </th>
        </tr>
      </thead>
      <tbody>
        {CHALLENGE_DECK_STATS.map(({ key, icon }) => (
          <tr key={key}>
            <td className={valueClass(yourStats[key], opponentStats[key])}>{yourStats[key]}</td>
            <th scope="row">
              <span className="flex items-center justify-center gap-[0.5cqw]">
                <span
                  aria-hidden
                  className="size-[1.2cqw] bg-contain bg-center bg-no-repeat"
                  style={{ backgroundImage: `url(${assets.icon(icon)})` }}
                />
                {translate(`daily.stats.${key}`)}
              </span>
            </th>
            <td className={valueClass(opponentStats[key], yourStats[key])}>{opponentStats[key]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
