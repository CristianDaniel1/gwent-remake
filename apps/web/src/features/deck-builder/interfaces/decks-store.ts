import type { DeckList, Faction } from '@gwent/engine';

/** Set of decks being edited: free (every card) or limited to the account collection. */
export type DeckPool = 'free' | 'owned';

export type OpponentDeck = { kind: 'random' } | { kind: 'custom'; deck: DeckList };

export interface DecksState {
  faction: Faction;
  /** Decks that may use every card. */
  decks: Record<Faction, DeckList>;
  /** Decks limited to the cards of the account. */
  ownedDecks: Record<Faction, DeckList>;
  /** Which set of decks is being edited and played. */
  pool: DeckPool;
  opponent: OpponentDeck;
  /**
   * Switches the deck being edited to another faction.
   *
   * @param faction - Faction to edit.
   */
  setFaction(faction: Faction): void;
  /**
   * Switches between the free decks and the decks limited to the collection.
   *
   * @param pool - Set of decks to edit and play.
   */
  setPool(pool: DeckPool): void;
  /**
   * Sets the leader of the current deck.
   *
   * @param leader - Card id of the leader.
   */
  setLeader(leader: number): void;
  /**
   * Adds one copy of a card to the current deck, if it still fits.
   *
   * @param cardId - Card id to add.
   */
  addCard(cardId: number): void;
  /**
   * Removes one copy of a card from the current deck.
   *
   * @param cardId - Card id to remove.
   */
  removeCard(cardId: number): void;
  /**
   * Replaces the deck of the imported deck's faction in the current pool and switches to it.
   *
   * @param deck - Deck to import.
   */
  importDeck(deck: DeckList): void;
  /**
   * Sets the deck the computer plays with.
   *
   * @param opponent - Random premade deck or a custom one.
   */
  setOpponent(opponent: OpponentDeck): void;
}
