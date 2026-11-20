import { PUZZLES } from '@gwent/engine';

/**
 * Keeps only the saved ids of puzzles that still exist, without repeats.
 *
 * @param persisted - Value read from storage.
 * @returns The solved puzzle ids.
 */
export const sanitizeSolved = (persisted: unknown): string[] => {
  const saved = (persisted ?? {}) as { solved?: unknown };
  if (!Array.isArray(saved.solved)) return [];
  const known = new Set(PUZZLES.map((puzzle) => puzzle.id));
  return [...new Set(saved.solved.filter((id): id is string => known.has(id as string)))];
};

/**
 * Finds the puzzle after the given one.
 *
 * @param id - Current puzzle id.
 * @returns The next puzzle id, or null after the last one.
 */
export const nextPuzzleId = (id: string): string | null => {
  const index = PUZZLES.findIndex((puzzle) => puzzle.id === id);
  return index < 0 ? null : (PUZZLES[index + 1]?.id ?? null);
};
