import type { CardDef } from '@gwent/engine';
import { useCardText } from '@/shared/i18n/useCardText';
import { CardTile } from '@/shared/ui/CardTile';
import type { CardFilter, OwnedCard } from '../interfaces/collection';
import { useCardGroupText } from '../hooks/useCardGroupText';
import { CardGroupIcon } from './CardGroupIcon';

interface CardShelfProps {
  group: CardFilter;
  cards: readonly OwnedCard[];
  showTitle: boolean;
  onOpen: (def: CardDef) => void;
}

export const CardShelf = ({ group, cards, showTitle, onOpen }: CardShelfProps) => {
  const cardText = useCardText();
  const groupText = useCardGroupText();
  const title = groupText(group);

  return (
    <section aria-label={title} className="flex flex-col gap-[0.8cqw]">
      {showTitle && (
        <h2 className="page-shelf-title">
          <CardGroupIcon filter={group} className="size-[1.6cqw]" />
          {title}
          <span className="text-body text-tan/70">{cards.length}</span>
        </h2>
      )}
      <ul
        aria-label={title}
        className="grid grid-cols-[repeat(auto-fill,6.6cqw)] gap-[1cqw] upright:justify-center"
      >
        {cards.map(({ def, copies }) => (
          <li key={def.id}>
            <CardTile
              def={def}
              count={copies}
              label={cardText(def).name}
              onClick={() => onOpen(def)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};
