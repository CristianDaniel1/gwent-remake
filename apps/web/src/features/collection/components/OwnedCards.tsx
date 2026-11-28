import type { CardCounts, CardDef } from '@gwent/engine';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CARD_GROUPS } from '../data/collection';
import { useCardGroupText } from '../hooks/useCardGroupText';
import type { CardFilter } from '../interfaces/collection';
import { ownedCardsOf } from '../lib/collection-stats';
import { CardFilterBar } from './CardFilterBar';
import { CardShelf } from './CardShelf';
import { CardViewer } from './CardViewer';

interface OwnedCardsProps {
  owned: CardCounts;
}

export const OwnedCards = ({ owned }: OwnedCardsProps) => {
  const { t: translate } = useTranslation();
  const groupText = useCardGroupText();
  const [filter, setFilter] = useState<CardFilter>('all');
  const [viewing, setViewing] = useState<CardDef>();
  const shelves = CARD_GROUPS.map((group) => ({ group, cards: ownedCardsOf(owned, group) }));
  const counts = Object.fromEntries([
    ['all', shelves.reduce((total, shelf) => total + shelf.cards.length, 0)],
    ...shelves.map((shelf) => [shelf.group, shelf.cards.length]),
  ]) as Record<CardFilter, number>;
  const visible = shelves.filter(
    (shelf) => (filter === 'all' || shelf.group === filter) && !!shelf.cards.length,
  );
  const visibleCards = visible.flatMap((shelf) => shelf.cards);

  return (
    <>
      <CardFilterBar current={filter} counts={counts} onChange={setFilter} />
      <div className="collection-shelves">
        {visible.map((shelf) => (
          <CardShelf
            key={shelf.group}
            group={shelf.group}
            cards={shelf.cards}
            showTitle={filter === 'all'}
            onOpen={setViewing}
          />
        ))}
        {!visible.length && (
          <p className="text-center text-[1.1cqw] text-tan">{translate('collection.empty')}</p>
        )}
      </div>
      <AnimatePresence>
        {viewing && (
          <CardViewer
            title={filter === 'all' ? translate('collection.tabs.owned') : groupText(filter)}
            cards={visibleCards}
            start={viewing}
            onClose={() => setViewing(undefined)}
          />
        )}
      </AnimatePresence>
    </>
  );
};
