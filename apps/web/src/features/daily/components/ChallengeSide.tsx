import { deckStats, findCardDef, type DeckList } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { useCardText } from '@/shared/i18n/useCardText';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { assets } from '@/shared/lib/assets';
import { cn } from '@/shared/lib/cn';
import { FactionShield } from '@/shared/ui/FactionShield';
import { GameCard } from '@/shared/ui/GameCard';
import { CHALLENGE_DECK_STATS } from '../data/deck-stats';

interface ChallengeSideProps {
  title: string;
  deck: DeckList;
  isOpponent?: boolean;
}

export const ChallengeSide = ({ title, deck, isOpponent }: ChallengeSideProps) => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
  const cardText = useCardText();
  const leader = findCardDef(deck.leader);
  const stats = deckStats(deck);

  return (
    <section
      aria-label={title}
      className={cn('flex items-center gap-[1.6cqw]', isOpponent && 'flex-row-reverse')}
    >
      <div
        className={cn(
          'h-[20cqw] w-[10.6cqw] shrink-0 drop-shadow-[0_0.4cqw_1cqw_rgba(0,0,0,0.9)]',
          isOpponent ? 'rotate-2' : '-rotate-2',
        )}
      >
        {leader && <GameCard def={leader} size="fill" lift={false} label={cardText(leader).name} />}
      </div>
      <div
        className={cn(
          'flex w-[17cqw] flex-col gap-[0.5cqw]',
          isOpponent ? 'items-end text-right' : 'items-start',
        )}
      >
        <p className="text-[0.95cqw] tracking-[0.35em] text-tan uppercase">{title}</p>
        <h2
          className={cn(
            'flex items-center gap-[0.6cqw] text-[1.8cqw] leading-none text-gold-light',
            isOpponent && 'flex-row-reverse',
          )}
        >
          <FactionShield faction={deck.faction} className="size-[2.4cqw]" />
          {factionText(deck.faction)}
        </h2>
        {leader && (
          <p className="text-[1cqw] text-parchment-dark">
            {translate('daily.leader', { leader: cardText(leader).name })}
          </p>
        )}
        <ul className="mt-[0.3cqw] grid grid-cols-2 gap-x-[1.2cqw] gap-y-[0.3cqw] text-[0.95cqw] text-parchment">
          {CHALLENGE_DECK_STATS.map(({ key, icon }) => (
            <li
              key={key}
              className={cn('flex items-center gap-[0.4cqw]', isOpponent && 'flex-row-reverse')}
            >
              <span
                aria-hidden
                className="size-[1.1cqw] bg-contain bg-center bg-no-repeat"
                style={{ backgroundImage: `url(${assets.icon(icon)})` }}
              />
              {translate(`daily.stats.${key}`, { count: stats[key] })}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
