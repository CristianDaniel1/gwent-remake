import { FACTIONS, type Faction } from '@gwent/engine';

/**
 * Finds the faction next to another one in the faction list, wrapping around at the ends.
 *
 * @param faction - Current faction.
 * @param step - How many places to move: -1 for the previous one, 1 for the next one.
 * @returns The faction at that place.
 */
export const stepFaction = (faction: Faction, step: number): Faction => {
  const index = FACTIONS.indexOf(faction);
  const next = (index + step + FACTIONS.length) % FACTIONS.length;
  return FACTIONS[next] ?? faction;
};
