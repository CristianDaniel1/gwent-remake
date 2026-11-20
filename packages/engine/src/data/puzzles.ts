import { z } from 'zod';
import { PuzzleSchema, type Puzzle } from '../puzzles/puzzle';
import rawPuzzles from './puzzles.json';

/** Every puzzle, in the order they are offered (easiest first). */
export const PUZZLES: readonly Puzzle[] = z.array(PuzzleSchema).parse(rawPuzzles);

/** Finds a puzzle by id. */
export function findPuzzle(id: string): Puzzle | undefined {
  return PUZZLES.find((puzzle) => puzzle.id === id);
}
