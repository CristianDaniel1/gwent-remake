import { findCardDef, type DeckList } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { useCardText } from '@/shared/i18n/useCardText';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { FactionShield } from '@/shared/ui/FactionShield';

interface DuelSideProps {
  title: string;
  deck: DeckList;
}

export const DuelSide = ({ title, deck }: DuelSideProps) => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
  const cardText = useCardText();
  const leader = findCardDef(deck.leader);

  return (
    <div className="flex flex-col items-center gap-[0.4cqw]">
      <FactionShield faction={deck.faction} className="size-[3cqw]" />
      <span className="text-body text-tan">{title}</span>
      <span className="font-display text-[1.7cqw] leading-none text-gold-light">
        {factionText(deck.faction)}
      </span>
      {leader && (
        <span className="text-small leading-tight text-balance text-parchment-dark">
          {translate('daily.leader', { leader: cardText(leader).name })}
        </span>
      )}
    </div>
  );
};
