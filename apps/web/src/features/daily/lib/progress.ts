import { DailyDateSchema } from '@gwent/shared';
import type { DailyProgress } from '../interfaces/progress';

const bestOf = (current: number | null, score: number | null) =>
  score === null ? current : Math.max(current ?? score, score);

/**
 * Adds a finished attempt to the progress, starting over on a new day.
 *
 * @param progress - Saved progress, or null.
 * @param date - Challenge day of the attempt.
 * @param score - Margin of a win, or null for a loss or draw.
 * @returns The new progress.
 */
export const addAttempt = (
  progress: DailyProgress | null,
  date: string,
  score: number | null,
): DailyProgress => {
  const today = progress?.date === date ? progress : { date, attempts: 0, bestScore: null };
  return { date, attempts: today.attempts + 1, bestScore: bestOf(today.bestScore, score) };
};

/**
 * Reads the saved progress, dropping anything malformed.
 *
 * @param persisted - Value read from storage.
 * @returns The progress, or null.
 */
export const sanitizeProgress = (persisted: unknown): DailyProgress | null => {
  const saved = (persisted as { progress?: Partial<DailyProgress> } | null)?.progress;
  const date = DailyDateSchema.safeParse(saved?.date);
  if (!saved || !date.success) return null;
  const { attempts, bestScore } = saved;
  return {
    date: date.data,
    attempts: Number.isInteger(attempts) ? Math.max(0, attempts ?? 0) : 0,
    bestScore: typeof bestScore === 'number' && Number.isInteger(bestScore) ? bestScore : null,
  };
};

/**
 * Formats a margin with its sign.
 *
 * @param score - Margin.
 * @returns The margin as +12, 0 or -3.
 */
export const formatScore = (score: number): string => (score > 0 ? `+${score}` : String(score));
