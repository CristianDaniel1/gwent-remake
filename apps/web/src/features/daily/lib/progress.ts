import { DailyDateSchema, shiftDailyDate } from '@gwent/shared';
import { z } from 'zod';
import { DAILY_WIN_DATES_LIMIT } from '../constants/daily';
import type { DailyProgress } from '../interfaces/progress';

/** What the browser saved; anything malformed falls back to no progress or no wins. */
const SavedDailySchema = z
  .object({
    progress: z
      .object({
        date: DailyDateSchema,
        attempts: z
          .number()
          .int()
          .catch(0)
          .transform((attempts) => Math.max(0, attempts)),
        bestScore: z.number().int().nullable().catch(null),
      })
      .nullable()
      .catch(null),
    winDates: z.array(z.unknown()).catch([]),
  })
  .catch({ progress: null, winDates: [] });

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
export const sanitizeProgress = (persisted: unknown): DailyProgress | null =>
  SavedDailySchema.parse(persisted).progress;

/**
 * Formats a margin with its sign.
 *
 * @param score - Margin.
 * @returns The margin as +12, 0 or -3.
 */
export const formatScore = (score: number): string => (score > 0 ? `+${score}` : String(score));

/**
 * Adds a won day to the list, keeping it sorted, without repeats and within the limit.
 *
 * @param winDates - Won days, oldest first.
 * @param date - Day of the new win.
 * @returns The updated list.
 */
export const addWinDate = (winDates: readonly string[], date: string): string[] =>
  [...new Set([...winDates, date])].sort().slice(-DAILY_WIN_DATES_LIMIT);

/**
 * Reads the saved won days, dropping anything malformed.
 *
 * @param persisted - Value read from storage.
 * @returns The won days, oldest first.
 */
export const sanitizeWinDates = (persisted: unknown): string[] => {
  const saved = SavedDailySchema.parse(persisted).winDates;
  const dates = saved.filter((date): date is string => DailyDateSchema.safeParse(date).success);
  return [...new Set(dates)].sort().slice(-DAILY_WIN_DATES_LIMIT);
};

/**
 * Counts the days in a row with a win, up to today (or yesterday while today is not won yet).
 *
 * @param winDates - Won days.
 * @param today - Today, as YYYY-MM-DD.
 * @returns How many days in a row the player won.
 */
export const winStreak = (winDates: readonly string[], today: string): number => {
  const won = new Set(winDates);
  let day = won.has(today) ? today : shiftDailyDate(today, -1);
  let streak = 0;
  while (won.has(day)) {
    streak++;
    day = shiftDailyDate(day, -1);
  }
  return streak;
};

/**
 * Formats the time left until the next challenge (midnight UTC).
 *
 * @param now - Current moment.
 * @returns The time left as HH:MM:SS.
 */
export const timeUntilNextChallenge = (now: Date): string => {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const seconds = Math.max(0, Math.floor((next - now.getTime()) / 1000));
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return parts.map((part) => String(part).padStart(2, '0')).join(':');
};
