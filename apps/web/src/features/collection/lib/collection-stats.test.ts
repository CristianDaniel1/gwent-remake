import { allCardDefs, STARTER_COLLECTION } from '@gwent/engine';
import { describe, expect, it } from 'vitest';
import { collectionTotals, missingSpecials } from './collection-stats';

describe('collectionTotals', () => {
  it('counts nothing for an empty collection and everything for a full one', () => {
    const full = new Map(allCardDefs().map((def) => [def.id, Math.max(1, def.count)]));
    const totals = collectionTotals(full);
    expect(collectionTotals(new Map())).toEqual({ owned: 0, total: totals.total });
    expect(totals.owned).toBe(totals.total);
  });
});

describe('missingSpecials', () => {
  it('lists only heroes and leaders the starter collection does not have', () => {
    const missing = missingSpecials(STARTER_COLLECTION);
    expect(missing.length).toBeGreaterThan(0);
    for (const def of missing) {
      expect(def.hero || def.type === 'leader').toBe(true);
      expect(STARTER_COLLECTION.has(def.id)).toBe(false);
    }
  });
});
