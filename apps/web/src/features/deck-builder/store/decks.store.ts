import { FACTIONS, leadersOf, premadeDecksFor, type DeckList, type Faction } from '@gwent/engine';
import { DeckSchema } from '@gwent/shared';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addCopy, removeCopy } from '../lib/deck-edit';
import type { DeckPool, DecksState } from '../interfaces/decks-store';

const defaultDeck = (faction: Faction): DeckList => {
  const premade = premadeDecksFor(faction)[0];
  return premade ?? { faction, leader: leadersOf(faction)[0]?.id ?? 0, cards: [] };
};

const defaultDecks = () =>
  Object.fromEntries(FACTIONS.map((faction) => [faction, defaultDeck(faction)])) as Record<
    Faction,
    DeckList
  >;

const isFaction = (value: unknown): value is Faction =>
  typeof value === 'string' && (FACTIONS as readonly string[]).includes(value);

const sanitizeDecks = (saved: Partial<Record<Faction, unknown>> | undefined) => {
  const decks = defaultDecks();
  for (const faction of FACTIONS) {
    const parsed = DeckSchema.safeParse(saved?.[faction]);
    if (parsed.success && parsed.data.faction === faction) decks[faction] = parsed.data;
  }
  return decks;
};

const sanitize = (
  persisted: unknown,
): Pick<DecksState, 'faction' | 'decks' | 'ownedDecks' | 'pool' | 'opponent'> => {
  const saved = (persisted ?? {}) as Partial<DecksState>;
  const customOpponent =
    saved.opponent?.kind === 'custom' && DeckSchema.safeParse(saved.opponent.deck).success;
  return {
    faction: isFaction(saved.faction) ? saved.faction : 'realms',
    decks: sanitizeDecks(saved.decks),
    ownedDecks: sanitizeDecks(saved.ownedDecks),
    pool: saved.pool === 'owned' ? 'owned' : 'free',
    opponent: customOpponent && saved.opponent ? saved.opponent : { kind: 'random' },
  };
};

const poolKey = (pool: DeckPool) => (pool === 'owned' ? 'ownedDecks' : 'decks');

/**
 * Store of the edited decks (one per faction, free and limited to the collection) and the
 * computer's deck, persisted in the browser.
 */
export const useDecksStore = create<DecksState>()(
  persist(
    (set) => {
      const editCurrent = (edit: (deck: DeckList) => DeckList) =>
        set((current) => {
          const key = poolKey(current.pool);
          const decks = current[key];
          return { [key]: { ...decks, [current.faction]: edit(decks[current.faction]) } };
        });

      return {
        faction: 'realms',
        decks: defaultDecks(),
        ownedDecks: defaultDecks(),
        pool: 'free',
        opponent: { kind: 'random' },
        setFaction: (faction) => set({ faction }),
        setPool: (pool) => set({ pool }),
        setLeader: (leader) => editCurrent((deck) => ({ ...deck, leader })),
        addCard: (cardId) => editCurrent((deck) => addCopy(deck, cardId)),
        removeCard: (cardId) => editCurrent((deck) => removeCopy(deck, cardId)),
        importDeck: (deck) =>
          set((current) => {
            const key = poolKey(current.pool);
            return { faction: deck.faction, [key]: { ...current[key], [deck.faction]: deck } };
          }),
        setOpponent: (opponent) => set({ opponent }),
      };
    },
    {
      name: 'gwent:decks',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ faction, decks, ownedDecks, pool, opponent }) => ({
        faction,
        decks,
        ownedDecks,
        pool,
        opponent,
      }),
      merge: (persisted, current) => ({ ...current, ...sanitize(persisted) }),
    },
  ),
);

/**
 * Selects the deck of the current faction.
 *
 * @param state - Decks store state.
 * @returns The deck being edited.
 */
export const selectCurrentDeck = (state: DecksState) => state[poolKey(state.pool)][state.faction];

/**
 * Selects the deck of the current faction in a given pool.
 *
 * @param pool - Free decks or decks limited to the collection.
 * @returns The selector.
 */
export const selectDeckOf = (pool: DeckPool) => (state: DecksState) =>
  state[poolKey(pool)][state.faction];
