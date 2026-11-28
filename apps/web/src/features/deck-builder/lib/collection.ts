import { fitToCollection, leadersOf, type CardCounts, type DeckList } from '@gwent/engine';
import type { Collection } from '@gwent/shared';

/**
 * Reads the cards of a collection as copies by card id.
 *
 * @param collection - Collection from the server.
 * @returns Copies owned of each card.
 */
export const toCardCounts = (collection: Collection): CardCounts => new Map(collection.cards);

/**
 * Keeps only what the account owns in a deck: extra copies leave, and a leader it does not own is
 * replaced by the first leader of the faction it owns.
 *
 * @param deck - Deck to fit.
 * @param owned - Copies owned of each card.
 * @returns The deck made only of owned cards.
 */
export const fitOwnedDeck = (deck: DeckList, owned: CardCounts): DeckList => {
  const fitted = fitToCollection(deck, owned);
  if (owned.has(deck.leader)) return fitted;
  const leader = leadersOf(deck.faction).find((def) => owned.has(def.id));
  return leader ? { ...fitted, leader: leader.id } : fitted;
};
