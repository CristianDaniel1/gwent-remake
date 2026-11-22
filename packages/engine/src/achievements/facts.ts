// What a finished match says about one player: the facts the achievements and the statistics read.
// They are computed once from the final state and the events, so the history never has to be
// replayed again to count them.
import { z } from 'zod';
import { findCardDef } from '../data/catalog';
import { applyAction } from '../core/apply-action';
import { createGame, type CreateGameOptions, type GameUpdate } from '../core/create-game';
import type { GameAction } from '../model/actions';
import { FACTIONS } from '../model/card';
import type { GameEvent } from '../model/events';
import { opponentOf, type PlayerId } from '../model/ids';
import type { GameState, RoundResult } from '../model/state';

/** Where a match was played. */
export const MATCH_ORIGINS = ['bot', 'online', 'daily'] as const;
export type MatchOrigin = (typeof MATCH_ORIGINS)[number];

const OutcomeSchema = z.enum(['win', 'loss', 'draw']);

export const MatchFactsSchema = z.object({
  origin: z.enum(MATCH_ORIGINS),
  faction: z.enum(FACTIONS),
  opponent: z.enum(FACTIONS),
  result: OutcomeSchema,
  /** Each round from the player's point of view. */
  rounds: z.array(
    z.object({
      own: z.number().int(),
      opponent: z.number().int(),
      result: OutcomeSchema,
    }),
  ),
  leaderUsed: z.boolean(),
  /** Match rules that were on (engine mutator ids). */
  mutators: z.array(z.string()).default([]),
  /** Spies the player put on the opponent's side. */
  spiesPlayed: z.number().int().nonnegative(),
  /** Cards the player played from the hand, as [card id, times] pairs. */
  cardsPlayed: z.array(z.tuple([z.number().int().nonnegative(), z.number().int().positive()])),
});
/** What a finished match says about one player. */
export type MatchFacts = z.infer<typeof MatchFactsSchema>;
type Outcome = z.infer<typeof OutcomeSchema>;

function outcomeOf(winner: PlayerId | null | 'draw', side: PlayerId): Outcome {
  if (winner === null || winner === 'draw') return 'draw';
  return winner === side ? 'win' : 'loss';
}

function roundFacts(round: RoundResult, side: PlayerId) {
  return {
    own: round.scores[side],
    opponent: round.scores[opponentOf(side)],
    result: outcomeOf(round.winner, side),
  };
}

/**
 * Plays the actions of a recorded match again, keeping every event.
 *
 * @param options - Seed, decks and mutators of the match.
 * @param actions - Every action, in order.
 * @returns The final state and all the events since the start.
 * @throws Error when an action is not legal at its turn.
 */
export function replayMatch(
  options: CreateGameOptions,
  actions: readonly GameAction[],
): GameUpdate {
  const start = createGame(options);
  let state = start.state;
  const events: GameEvent[] = [...start.events];
  actions.forEach((action, index) => {
    const result = applyAction(state, action);
    if (!result.ok) throw new Error(`Illegal action at position ${index}: ${result.error.code}`);
    state = result.state;
    events.push(...result.events);
  });
  return { state, events };
}

/**
 * Reads the facts of a finished match from one player's point of view.
 *
 * @param update - Final state and every event of the match.
 * @param side - Seat of the player.
 * @param origin - Where the match was played.
 * @returns The facts, or throws when the match did not finish.
 */
export function matchFacts(
  { state, events }: { state: GameState; events: readonly GameEvent[] },
  side: PlayerId,
  origin: MatchOrigin,
): MatchFacts {
  if (state.phase !== 'gameOver' || !state.result) throw new Error('The match did not finish');
  const played = new Map<number, number>();
  let spiesPlayed = 0;
  let leaderUsed = false;
  for (const event of events) {
    if (event.type === 'LEADER_ACTIVATED' && event.player === side) leaderUsed = true;
    if (event.type !== 'CARD_PLAYED' || event.player !== side) continue;
    const card = state.cards[event.cardId];
    if (!card) continue;
    played.set(card.defId, (played.get(card.defId) ?? 0) + 1);
    if (findCardDef(card.defId)?.abilities.includes('spy')) spiesPlayed++;
  }
  return {
    origin,
    faction: state.players[side].faction,
    opponent: state.players[opponentOf(side)].faction,
    result: outcomeOf(state.result, side),
    rounds: state.roundHistory.map((round) => roundFacts(round, side)),
    leaderUsed,
    mutators: [...state.mutators],
    spiesPlayed,
    cardsPlayed: [...played].sort(([left], [right]) => left - right),
  };
}
