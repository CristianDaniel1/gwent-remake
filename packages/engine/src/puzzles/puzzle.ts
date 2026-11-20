// Puzzles: a match position the player (p1) must win in the current round.
import { z } from 'zod';
import { chooseAiActionFor } from '../ai/difficulty';
import { applyAction } from '../core/apply-action';
import { deriveSeed, randomFrom } from '../core/rng';
import { scenario, ScenarioSpecSchema } from '../core/scenario';
import { getLegalActions } from '../core/legal-actions';
import type { GameAction } from '../model/actions';
import type { GameState } from '../model/state';

export const PUZZLE_LEVELS = ['easy', 'medium', 'hard'] as const;
export type PuzzleLevel = (typeof PUZZLE_LEVELS)[number];

/** Bots that may play the opponent: both are deterministic for a given random source. */
export const PUZZLE_OPPONENTS = ['easy', 'normal'] as const;
export type PuzzleOpponent = (typeof PUZZLE_OPPONENTS)[number];

/** Seat of the player in every puzzle. */
export const PUZZLE_PLAYER = 'p1';

const isFinalRound = (spec: z.infer<typeof ScenarioSpecSchema>) =>
  spec.p1?.health === 1 && spec.p2?.health === 1;

/** Position in the final round (both players with one gem): winning it wins the match. */
export const FinalRoundScenarioSchema = ScenarioSpecSchema.refine(isFinalRound, {
  message: 'The position must be the final round (health 1 for both players)',
});

export const PuzzleSchema = z.object({
  /** Stable id (also the translation key of the title, goal and hint). */
  id: z.string().regex(/^[a-z0-9-]+$/),
  level: z.enum(PUZZLE_LEVELS),
  /** Bot that plays the opponent (default normal). */
  opponent: z.enum(PUZZLE_OPPONENTS).default('normal'),
  scenario: FinalRoundScenarioSchema,
});
export type Puzzle = z.infer<typeof PuzzleSchema>;

export type PuzzleOutcome = 'playing' | 'solved' | 'failed';

/** Builds the starting position of a puzzle. */
export function createPuzzleGame(puzzle: Puzzle): GameState {
  return scenario(puzzle.scenario);
}

/** Seed of the opponent's random source in a puzzle (the same in the game and in the solver). */
export function puzzleBotSeed(puzzle: Puzzle): number {
  return deriveSeed(puzzle.scenario.seed ?? 1, 'bot');
}

/** Result of a puzzle: playing until the match ends, then solved when the player won it. */
export function puzzleOutcome(state: GameState): PuzzleOutcome {
  if (state.phase !== 'gameOver') return 'playing';
  return state.result === PUZZLE_PLAYER ? 'solved' : 'failed';
}

export interface PuzzleSolution {
  /** Every action of the winning line, the opponent's included. */
  actions: GameAction[];
}

interface SearchNode {
  state: GameState;
  botSeed: number;
  actions: GameAction[];
}

/** Maximum positions the solver visits before giving up. */
export const PUZZLE_SOLVER_MAX_NODES = 200_000;

/**
 * Searches every line of the player against the puzzle's bot (which answers the same way as in the
 * game) for one that wins.
 */
export function solvePuzzle(puzzle: Puzzle): PuzzleSolution | null {
  const stack: SearchNode[] = [
    { state: createPuzzleGame(puzzle), botSeed: puzzleBotSeed(puzzle), actions: [] },
  ];
  for (let visited = 0; visited < PUZZLE_SOLVER_MAX_NODES; visited++) {
    const node = stack.pop();
    if (!node) return null;
    const outcome = puzzleOutcome(node.state);
    if (outcome === 'solved') return { actions: node.actions };
    if (outcome === 'playing') stack.push(...expand(node, puzzle.opponent));
  }
  return null;
}

function expand(node: SearchNode, opponent: PuzzleOpponent): SearchNode[] {
  const playerMoves = getLegalActions(node.state, PUZZLE_PLAYER);
  if (playerMoves.length) {
    return playerMoves.flatMap((action) => follow(node, action, node.botSeed));
  }
  const cell = { state: node.botSeed };
  const action = chooseAiActionFor(opponent, node.state, 'p2', randomFrom(cell));
  return action ? follow(node, action, cell.state) : [];
}

function follow(node: SearchNode, action: GameAction, botSeed: number): SearchNode[] {
  const result = applyAction(node.state, action);
  if (!result.ok) return [];
  return [{ state: result.state, botSeed, actions: [...node.actions, action] }];
}
