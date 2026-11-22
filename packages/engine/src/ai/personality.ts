// Bot "personality": multipliers on the weights the rule-based bot gives each kind of move.
// 1 keeps the normal bot; above 1 makes a kind of move more likely, below 1 less likely.
import { z } from 'zod';
import { defOf } from '../core/zones';
import type { GameAction } from '../model/actions';
import type { GameState } from '../model/state';

/** Kinds of move a personality can favor or avoid. */
export const MOVE_KINDS = ['unit', 'spy', 'weather', 'special', 'leader', 'pass'] as const;
export type MoveKind = (typeof MOVE_KINDS)[number];

const MultiplierSchema = z.number().min(0).max(5);

export const BotPersonalitySchema = z.partialRecord(z.enum(MOVE_KINDS), MultiplierSchema);
/** Weight multiplier of each kind of move (missing kinds keep the normal weight). */
export type BotPersonality = z.infer<typeof BotPersonalitySchema>;

/** The normal bot: every weight as it is. */
export const NEUTRAL_PERSONALITY: BotPersonality = {};

/** Tells which kind of move an action is. */
export function moveKind(state: GameState, action: GameAction): MoveKind {
  if (action.type === 'PASS') return 'pass';
  if (action.type === 'ACTIVATE_LEADER') return 'leader';
  if (action.type !== 'PLAY_CARD') return 'unit';
  const def = defOf(state, action.cardId);
  if (def.abilities.includes('spy')) return 'spy';
  if (def.type === 'weather') return 'weather';
  if (def.type === 'special') return 'special';
  return 'unit';
}

/** Applies a personality to the weight of a move. */
export function personalWeight(
  state: GameState,
  action: GameAction,
  weight: number,
  personality: BotPersonality,
): number {
  return weight * (personality[moveKind(state, action)] ?? 1);
}
