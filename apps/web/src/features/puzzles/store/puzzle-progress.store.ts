import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { PUZZLE_PROGRESS_KEY } from '../constants/puzzles';
import type { PuzzleProgressState } from '../interfaces/progress';
import { sanitizeSolved } from '../lib/progress';

/** Store of the solved puzzles, persisted in the browser. */
export const usePuzzleProgressStore = create<PuzzleProgressState>()(
  persist(
    (set) => ({
      solved: [],
      markSolved: (id) =>
        set((current) =>
          current.solved.includes(id) ? current : { solved: [...current.solved, id] },
        ),
    }),
    {
      name: PUZZLE_PROGRESS_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ solved }) => ({ solved }),
      merge: (persisted, current) => ({ ...current, solved: sanitizeSolved(persisted) }),
    },
  ),
);
