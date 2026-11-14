import { defOf, type CardInstanceId, type GameState } from '@gwent/engine';
import type { ReactNode } from 'react';
import { useCardText } from '@/shared/i18n/useCardText';
import { AbilityList } from '@/shared/ui/AbilityList';
import { Carousel } from '@/shared/ui/carousel/Carousel';
import { GameCard } from '@/shared/ui/GameCard';
import { CAROUSEL_DETAILS } from '@/shared/constants/carousel';

export interface CardCarouselProps {
  state: GameState;
  title: string;
  cardIds: readonly CardInstanceId[];
  startId?: CardInstanceId | undefined;
  onSelect?: ((id: CardInstanceId) => void) | undefined;
  selectLabel?: string | undefined;
  marked?: ReadonlySet<CardInstanceId> | undefined;
  onClose?: (() => void) | undefined;
  footer?: ReactNode;
  progress?: { used: number; total: number } | undefined;
}

export const CardCarousel = ({
  state,
  title,
  cardIds,
  startId,
  onSelect,
  selectLabel,
  marked,
  onClose,
  footer,
  progress,
}: CardCarouselProps) => {
  const cardText = useCardText();
  const ids = cardIds.filter((id) => state.cards[id]);
  const items = ids.map((id) => {
    const def = defOf(state, id);
    const name = cardText(def).name;
    return {
      key: id,
      label: name,
      marked: marked?.has(id) ?? false,
      content: (
        <GameCard def={def} size="fill" lift={false} label={name} className="rounded-[1.5cqw]" />
      ),
    };
  });

  return (
    <Carousel
      title={title}
      items={items}
      startIndex={startId ? ids.indexOf(startId) : 0}
      onSelect={
        onSelect
          ? (index) => {
              const id = ids[index];
              if (id) onSelect(id);
            }
          : undefined
      }
      selectLabel={selectLabel}
      details={(index) => {
        const id = ids[index];
        return id && <AbilityList def={defOf(state, id)} className={CAROUSEL_DETAILS} />;
      }}
      onClose={onClose}
      footer={footer}
      progress={progress}
    />
  );
};
