import type { CardCounts, CardDef } from '@gwent/engine';
import { Layers } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { recordOf } from '@/shared/lib/records';
import { EmptyState } from '@/shared/ui/EmptyState';
import { FilterBar } from '@/shared/ui/FilterBar';
import { CARD_FILTERS, CARD_GROUPS } from '../data/collection';
import { useCardGroupText } from '../hooks/useCardGroupText';
import type { CardFilter } from '../interfaces/collection';
import { ownedCardsOf } from '../lib/collection-stats';
import { CardGroupIcon } from './CardGroupIcon';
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
  const counts = recordOf(CARD_FILTERS, (key) =>
    shelves
      .filter((shelf) => key === 'all' || shelf.group === key)
      .reduce((total, shelf) => total + shelf.cards.length, 0),
  );
  const visible = shelves.filter(
    (shelf) => (filter === 'all' || shelf.group === filter) && !!shelf.cards.length,
  );
  const visibleCards = visible.flatMap((shelf) => shelf.cards);

  return (
    <>
      <FilterBar
        label={translate('collection.groups')}
        filters={CARD_FILTERS}
        current={filter}
        counts={counts}
        renderFilter={(name) => (
          <>
            <CardGroupIcon filter={name} className="size-[1.5cqw]" />
            {groupText(name)}
          </>
        )}
        onChange={setFilter}
      />
      <div className="page-shelves">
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
          <EmptyState compact icon={Layers} title={translate('collection.empty')} />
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
