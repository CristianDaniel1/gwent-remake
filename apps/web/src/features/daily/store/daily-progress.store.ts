import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DAILY_PROGRESS_KEY } from '../constants/daily';
import type { DailyProgressState } from '../interfaces/progress';
import { addAttempt, addWinDate, sanitizeProgress, sanitizeWinDates } from '../lib/progress';

/** Store of the attempts at the daily challenge, persisted in the browser. */
export const useDailyProgressStore = create<DailyProgressState>()(
  persist(
    (set) => ({
      progress: null,
      winDates: [],
      recordAttempt: (date, score) =>
        set((current) => ({
          progress: addAttempt(current.progress, date, score),
          winDates: score === null ? current.winDates : addWinDate(current.winDates, date),
        })),
    }),
    {
      name: DAILY_PROGRESS_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ progress, winDates }) => ({ progress, winDates }),
      merge: (persisted, current) => ({
        ...current,
        progress: sanitizeProgress(persisted),
        winDates: sanitizeWinDates(persisted),
      }),
    },
  ),
);
