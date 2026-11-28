import type { CardDef } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { CAROUSEL_DETAILS } from '@/shared/constants/carousel';
import { useCardText } from '@/shared/i18n/useCardText';
import { AbilityList } from '@/shared/ui/AbilityList';
import { Carousel } from '@/shared/ui/carousel/Carousel';
import { GameCard } from '@/shared/ui/GameCard';
import type { OwnedCard } from '../interfaces/collection';

interface CardViewerProps {
  title: string;
  cards: readonly OwnedCard[];
  start: CardDef;
  onClose: () => void;
}

export const CardViewer = ({ title, cards, start, onClose }: CardViewerProps) => {
  const { t: translate } = useTranslation();
  const cardText = useCardText();
  const items = cards.map(({ def }) => {
    const name = cardText(def).name;
    return {
      key: String(def.id),
      label: name,
      content: (
        <GameCard def={def} size="fill" lift={false} label={name} className="rounded-[1.5cqw]" />
      ),
    };
  });

  const details = (index: number) => {
    const card = cards[index];
    if (!card) return null;
    return (
      <div className={CAROUSEL_DETAILS}>
        <p className="mb-[0.4cqw] text-center text-[1.05cqw] text-gold-light [text-shadow:0_0.1cqw_0.2cqw_#000]">
          {card.copies
            ? translate('collection.copiesOwned', { count: card.copies })
            : translate('collection.notOwned')}
        </p>
        <AbilityList def={card.def} />
      </div>
    );
  };

  return (
    <Carousel
      title={title}
      items={items}
      startIndex={cards.findIndex(({ def }) => def.id === start.id)}
      details={details}
      onClose={onClose}
    />
  );
};
