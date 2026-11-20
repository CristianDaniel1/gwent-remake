import { allCardDefs, type CardCounts, type CardDef } from '@gwent/engine';

/** Copies of a card a full collection has (a leader counts once; tokens are not collected). */
const fullCopies = (def: CardDef): number => (def.type === 'leader' ? 1 : def.count);

/**
 * Counts the cards an account owns out of every card it can collect.
 *
 * @param owned - Copies owned of each card.
 * @returns The copies owned and the copies of a full collection.
 */
export const collectionTotals = (owned: CardCounts) =>
  allCardDefs().reduce(
    (totals, def) => {
      const full = fullCopies(def);
      return {
        owned: totals.owned + Math.min(full, owned.get(def.id) ?? 0),
        total: totals.total + full,
      };
    },
    { owned: 0, total: 0 },
  );

/**
 * Lists the heroes and leaders the account does not own yet (they are not in the reward tracks).
 *
 * @param owned - Copies owned of each card.
 * @returns The missing heroes and leaders.
 */
export const missingSpecials = (owned: CardCounts): CardDef[] =>
  allCardDefs().filter(
    (def) => (def.hero || def.type === 'leader') && fullCopies(def) > 0 && !owned.has(def.id),
  );
