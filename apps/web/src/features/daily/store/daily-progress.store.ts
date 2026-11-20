import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DAILY_PROGRESS_KEY } from '../constants/daily';
import type { DailyProgressState } from '../interfaces/progress';
import { addAttempt, sanitizeProgress } from '../lib/progress';

/** Store of the attempts at the daily challenge, persisted in the browser. */
export const useDailyProgressStore = create<DailyProgressState>()(
  persist(
    (set) => ({
      progress: null,
      recordAttempt: (date, score) =>
        set((current) => ({ progress: addAttempt(current.progress, date, score) })),
    }),
    {
      name: DAILY_PROGRESS_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ progress }) => ({ progress }),
      merge: (persisted, current) => ({ ...current, progress: sanitizeProgress(persisted) }),
    },
  ),
);
