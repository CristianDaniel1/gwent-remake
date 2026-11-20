// Test helpers around the scenario builder.
import type { CardInstanceId } from '../model/ids';
import type { GameState } from '../model/state';

export { scenario, type ScenarioSpec, type SideSpec } from '../core/scenario';

/** Id of the n-th instance (in creation order) of a card. */
export function cardOf(state: GameState, defId: number, n = 0): CardInstanceId {
  const matches = Object.values(state.cards).filter((c) => c.defId === defId);
  const card = matches[n];
  if (!card) throw new Error(`Card ${defId} (#${n}) is not in the match`);
  return card.id;
}

/** DefIds of the cards in a list of ids (to compare zones in tests). */
export function defIds(state: GameState, ids: readonly CardInstanceId[]): number[] {
  return ids.map((id) => state.cards[id]?.defId ?? -1);
}
