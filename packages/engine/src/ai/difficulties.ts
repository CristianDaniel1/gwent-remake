// Kept apart from difficulty.ts (which pulls in the whole bot) so the list is cheap to import.
export const AI_DIFFICULTIES = ['easy', 'normal', 'hard'] as const;
export type AiDifficulty = (typeof AI_DIFFICULTIES)[number];
