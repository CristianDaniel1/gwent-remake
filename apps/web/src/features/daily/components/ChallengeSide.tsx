import { findCardDef, type DeckList } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { useCardText } from '@/shared/i18n/useCardText';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { FactionShield } from '@/shared/ui/FactionShield';

interface ChallengeSideProps {
  title: string;
  deck: DeckList;
}

export const ChallengeSide = ({ title, deck }: ChallengeSideProps) => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
  const cardText = useCardText();
  const leader = findCardDef(deck.leader);

  return (
    <div className="flex flex-col items-center gap-[0.4cqw]">
      <h2 className="text-[1.1cqw] text-gold">{title}</h2>
      <FactionShield faction={deck.faction} className="size-[4cqw]" />
      <p className="text-[1.05cqw]">{factionText(deck.faction)}</p>
      {leader && (
        <p className="text-[0.9cqw] text-[tan]">
          {translate('daily.leader', { leader: cardText(leader).name })}
        </p>
      )}
    </div>
  );
};
