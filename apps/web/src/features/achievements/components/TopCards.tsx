import { findCardDef } from '@gwent/engine';
import type { PlayerStats } from '@gwent/shared';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useCardText } from '@/shared/i18n/useCardText';
import { assets } from '@/shared/lib/assets';
import { TOP_CARDS_SHOWN } from '../constants/achievements';

interface TopCardsProps {
  cards: PlayerStats['topCards'];
}

export const TopCards = ({ cards }: TopCardsProps) => {
  const { t: translate } = useTranslation();
  const cardText = useCardText();
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-[0.6cqw]">
      <h2 id={titleId} className="page-shelf-title">
        {translate('stats.topCards')}
      </h2>
      <ol className="flex gap-[1cqw] upright:flex-wrap">
        {cards.slice(0, TOP_CARDS_SHOWN).map(([cardId, times], index) => {
          const def = findCardDef(cardId);
          const name = def ? cardText(def).name : String(cardId);
          return (
            <li
              key={cardId}
              aria-label={translate('stats.cardTimes', { card: name, count: times })}
              className="flex w-[6.4cqw] flex-col items-center gap-[0.3cqw]"
            >
              <span
                aria-hidden
                className="relative aspect-[410/775] w-full bg-contain bg-center bg-no-repeat shadow-md"
                style={def && { backgroundImage: `url(${assets.cardLg(def.image)})` }}
              >
                <span className="stats-card-rank">{index + 1}</span>
              </span>
              <span aria-hidden className="text-small text-gold-light">
                {translate('stats.times', { count: times })}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
