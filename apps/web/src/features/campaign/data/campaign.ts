import type { AiDifficulty } from '@gwent/engine';

/** Roman numeral of each campaign position, from the first opponent. */
export const CHALLENGE_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

/** Skulls shown for each bot difficulty. */
export const DIFFICULTY_SKULLS: Record<AiDifficulty, number> = { easy: 1, normal: 2, hard: 3 };
