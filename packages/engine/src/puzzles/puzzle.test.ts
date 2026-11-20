import { describe, expect, it } from 'vitest';
import { applyAction } from '../core/apply-action';
import { findPuzzle, PUZZLES } from '../data/puzzles';
import { createPuzzleGame, PuzzleSchema, puzzleOutcome, solvePuzzle, type Puzzle } from './puzzle';

const anyPuzzle = (): Puzzle => {
  const puzzle = PUZZLES[0];
  if (!puzzle) throw new Error('No puzzles');
  return puzzle;
};

describe('puzzles', () => {
  it('has unique ids', () => {
    const ids = PUZZLES.map((puzzle) => puzzle.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(PUZZLES.map((puzzle) => [puzzle.id, puzzle] as const))(
    '%s has a winning line against its bot',
    (_, puzzle) => {
      const solution = solvePuzzle(puzzle);
      expect(solution).not.toBeNull();
      let state = createPuzzleGame(puzzle);
      for (const action of solution?.actions ?? []) {
        const result = applyAction(state, action);
        if (!result.ok) throw new Error(result.error.code);
        state = result.state;
      }
      expect(puzzleOutcome(state)).toBe('solved');
    },
  );

  it.each(PUZZLES.map((puzzle) => [puzzle.id, puzzle] as const))(
    '%s is not solved by passing right away',
    (_, puzzle) => {
      let state = createPuzzleGame(puzzle);
      const passed = applyAction(state, { type: 'PASS', player: 'p1' });
      if (!passed.ok) throw new Error(passed.error.code);
      state = passed.state;
      const opponentHasCards = state.phase !== 'gameOver';
      expect(opponentHasCards || puzzleOutcome(state) === 'failed').toBe(true);
    },
  );

  it('starts in the final round with the player to move', () => {
    for (const puzzle of PUZZLES) {
      const state = createPuzzleGame(puzzle);
      expect(state.players.p1.health).toBe(1);
      expect(state.players.p2.health).toBe(1);
      expect(state.currentPlayer).toBe('p1');
    }
  });

  it('finds a puzzle by id', () => {
    expect(findPuzzle(anyPuzzle().id)).toBe(anyPuzzle());
    expect(findPuzzle('nope')).toBeUndefined();
  });
});

describe('PuzzleSchema', () => {
  it('rejects a position outside the final round', () => {
    const { scenario } = anyPuzzle();
    const parsed = PuzzleSchema.safeParse({
      id: 'two-gems',
      level: 'easy',
      scenario: { ...scenario, p1: { ...scenario.p1, health: 2 } },
    });
    expect(parsed.success).toBe(false);
  });

  it('rejects an unknown card', () => {
    const parsed = PuzzleSchema.safeParse({
      id: 'bad-card',
      level: 'easy',
      scenario: { p1: { health: 1, hand: [9999] }, p2: { health: 1 } },
    });
    expect(parsed.success).toBe(false);
  });

  it('rejects the hard bot as the opponent', () => {
    const parsed = PuzzleSchema.safeParse({ ...anyPuzzle(), opponent: 'hard' });
    expect(parsed.success).toBe(false);
  });
});

describe('puzzleOutcome', () => {
  it('is playing while the match is not over', () => {
    expect(puzzleOutcome(createPuzzleGame(anyPuzzle()))).toBe('playing');
  });

  it('is failed when the player loses the round', () => {
    const state = createPuzzleGame(anyPuzzle());
    const result = applyAction(state, { type: 'PASS', player: 'p1' });
    if (!result.ok) throw new Error(result.error.code);
    expect(puzzleOutcome(result.state)).toBe('failed');
  });
});
