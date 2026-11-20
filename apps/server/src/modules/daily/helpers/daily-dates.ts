import { dailyDateOf, shiftDailyDate } from '@gwent/shared';
import { DAILY_LATE_DAYS } from '../constants/daily.constants';

/**
 * Lists the challenge days that still accept entries.
 *
 * @param now - Current moment.
 * @returns Today and the late days, as YYYY-MM-DD.
 */
export const openDailyDates = (now: Date): string[] => {
  const today = dailyDateOf(now);
  return Array.from({ length: DAILY_LATE_DAYS + 1 }, (_, days) => shiftDailyDate(today, -days));
};
