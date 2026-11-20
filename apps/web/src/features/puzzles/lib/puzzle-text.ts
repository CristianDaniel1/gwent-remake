import type { TFunction } from 'i18next';
import type { PuzzleText } from '../interfaces/puzzle-text';

const translatedPart = (translate: TFunction, id: string, part: keyof PuzzleText): string =>
  translate(`puzzles.items.${id}.${part}` as never) as unknown as string;

/**
 * Translates the title, goal and hint of a puzzle.
 *
 * @param translate - Translation function.
 * @param id - Puzzle id.
 * @returns The puzzle texts.
 */
export const puzzleText = (translate: TFunction, id: string): PuzzleText => ({
  title: translatedPart(translate, id, 'title'),
  goal: translatedPart(translate, id, 'goal'),
  hint: translatedPart(translate, id, 'hint'),
});
