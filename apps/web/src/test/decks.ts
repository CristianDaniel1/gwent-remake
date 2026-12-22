import { PREMADE_DECKS, type DeckList, type PlayerId } from '@gwent/engine';

/**
 * Reads a premade deck of the engine.
 *
 * @param index - Position in the premade decks.
 * @returns The deck, ready to play.
 */
export const premadeDeck = (index: number): DeckList => {
  const deck = PREMADE_DECKS[index];
  if (!deck) throw new Error(`There is no premade deck ${index}`);
  return deck;
};

/** Decks of a test match: Northern Realms against Monsters. */
export const TEST_DECKS: Record<PlayerId, DeckList> = { p1: premadeDeck(0), p2: premadeDeck(2) };
