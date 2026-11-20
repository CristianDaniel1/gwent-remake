import {
  FACTIONS,
  nextReward,
  remainingRewards,
  type CardCounts,
  type Faction,
} from '@gwent/engine';
import type { Collection, RewardTrack } from '@gwent/shared';

const toTrack = (collection: CardCounts, faction: Faction): RewardTrack => {
  const next = nextReward(collection, faction);
  const remaining = remainingRewards(collection, faction);
  return next === null ? { remaining } : { next, remaining };
};

/**
 * Converts the cards of an account into the API format, with the reward track of each faction.
 *
 * @param collection - Copies owned of each card.
 * @returns The collection as the API returns it.
 */
export const toCollection = (collection: CardCounts): Collection => ({
  cards: [...collection].sort(([left], [right]) => left - right),
  tracks: Object.fromEntries(
    FACTIONS.map((faction) => [faction, toTrack(collection, faction)]),
  ) as Record<Faction, RewardTrack>,
});
