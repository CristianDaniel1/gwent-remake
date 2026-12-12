import {
  defOf,
  naturalSide,
  type CardInstanceId,
  type CombatRow,
  type GameAction,
  type GameState,
  type PlayerId,
} from '@gwent/engine';
import type { PlayAction, TargetOption, Targets } from '../interfaces/controls';

/**
 * Builds the key that identifies a row target.
 *
 * @param side - Owner of the row.
 * @param row - Combat row.
 * @returns The target key.
 */
export const targetKey = (side: PlayerId, row: CombatRow) => `${side}:${row}`;
/**
 * Builds the key that identifies a card target.
 *
 * @param id - Card instance id.
 * @returns The target key.
 */
export const cardKey = (id: CardInstanceId) => `card:${id}`;

/**
 * Lists the legal plays of one card.
 *
 * @param legal - Legal actions of the player.
 * @param cardId - Card in hand.
 * @returns The PLAY_CARD actions of that card.
 */
export const playsOf = (legal: readonly GameAction[], cardId: CardInstanceId) =>
  legal.filter(
    (action): action is PlayAction => action.type === 'PLAY_CARD' && action.cardId === cardId,
  );

/**
 * Lists where the selected card (or the leader) can be played.
 *
 * @param state - Current game state.
 * @param human - Player on the bottom of the board.
 * @param selected - Selected card or leader.
 * @param legal - Legal actions of the player.
 * @returns One option per target, with the key the board highlights.
 */
export const optionsFor = (
  state: GameState,
  human: PlayerId,
  selected: CardInstanceId,
  legal: readonly GameAction[],
): TargetOption[] => {
  if (selected === state.players[human].leader) {
    const canUseLeader = legal.some((action) => action.type === 'ACTIVATE_LEADER');
    return canUseLeader
      ? [{ action: { type: 'ACTIVATE_LEADER', player: human }, key: 'leader', special: false }]
      : [];
  }
  const isUnit = defOf(state, selected).type === 'unit';
  const side = isUnit ? naturalSide(state, selected) : human;
  return playsOf(legal, selected).map((play) => {
    if (play.targetId) return { action: play, key: cardKey(play.targetId), special: false };
    if (play.row) return { action: play, key: targetKey(side, play.row), special: !isUnit };
    return { action: play, key: 'free', special: false };
  });
};

/**
 * Groups the options by the kind of target the board shows.
 *
 * @param options - Options of the selected card.
 * @returns The rows, special slots and cards to highlight, and the play without a target.
 */
export const targetsOf = (options: readonly TargetOption[]): Targets => {
  const targets: Targets = { rows: new Set(), specials: new Set(), cards: new Set(), free: null };
  for (const { action, key, special } of options) {
    if (action.type !== 'PLAY_CARD') continue;
    if (action.targetId) targets.cards.add(action.targetId);
    else if (special) targets.specials.add(key);
    else if (action.row) targets.rows.add(key);
    else targets.free = action;
  }
  return targets;
};
