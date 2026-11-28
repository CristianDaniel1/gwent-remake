import type { AiDifficulty } from '@gwent/engine';

/** Skulls shown for each bot difficulty. */
export const DIFFICULTY_SKULLS: Record<AiDifficulty, number> = { easy: 1, normal: 2, hard: 3 };

/** Highest number of skulls a difficulty can show. */
export const MAX_DIFFICULTY_SKULLS = 3;
