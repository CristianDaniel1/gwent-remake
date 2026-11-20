import { copiesInDeck, deckPool, findCardDef, type CardCounts, type DeckList } from '@gwent/engine';
import { copiesLeft } from './deck-edit';
import type { PanelCard } from '../interfaces/panel-cards';

/**
 * Lists the faction cards that still have copies to add to the deck.
 *
 * @param deck - Deck being edited.
 * @param owned - Cards of the account when playing with the collection (every card otherwise).
 * @returns The cards with their available copies.
 */
export const collectionCards = (deck: DeckList, owned?: CardCounts): PanelCard[] =>
  deckPool(deck.faction).flatMap((def) => {
    const left = copiesLeft(deck, def.id);
    const count = owned
      ? Math.min(left, (owned.get(def.id) ?? 0) - copiesInDeck(deck, def.id))
      : left;
    return count > 0 ? [{ def, count, enabled: true }] : [];
  });

/**
 * Lists the cards in the deck.
 *
 * @param deck - Deck being edited.
 * @returns The cards with their copy counts.
 */
export const deckCards = (deck: DeckList): PanelCard[] =>
  deck.cards.flatMap(([id]) => {
    const def = findCardDef(id);
    return def ? [{ def, count: copiesInDeck(deck, id), enabled: true }] : [];
  });
