import { collectionIssues, type CardCounts } from '@gwent/engine';
import { useEffect } from 'react';
import { selectCurrentDeck, useDecksStore } from '../store/decks.store';
import { fitOwnedDeck } from '../lib/collection';

/**
 * Edits the decks limited to the collection while it applies, and keeps them free of cards the
 * account does not own.
 *
 * @param usesCollection - Whether the deck builder is limited to the account's cards.
 * @param owned - Cards of the account, once loaded.
 */
export const useDeckPool = (usesCollection: boolean, owned: CardCounts | undefined) => {
  const deck = useDecksStore(selectCurrentDeck);
  const setPool = useDecksStore((store) => store.setPool);
  const importDeck = useDecksStore((store) => store.importDeck);

  useEffect(() => {
    setPool(usesCollection ? 'owned' : 'free');
    if (!usesCollection || !owned) return;
    const current = selectCurrentDeck(useDecksStore.getState());
    if (collectionIssues(current, owned).length) importDeck(fitOwnedDeck(current, owned));
  }, [usesCollection, owned, deck, setPool, importDeck]);
};
