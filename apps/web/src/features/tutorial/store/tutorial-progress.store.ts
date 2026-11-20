import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { TUTORIAL_PROGRESS_KEY } from '../constants/tutorial';
import type { TutorialProgressState } from '../interfaces/progress';
import { sanitizeFinished } from '../lib/steps';

/** Store of the finished tutorial lessons, persisted in the browser. */
export const useTutorialProgressStore = create<TutorialProgressState>()(
  persist(
    (set) => ({
      finished: [],
      markFinished: (id) =>
        set((current) =>
          current.finished.includes(id) ? current : { finished: [...current.finished, id] },
        ),
    }),
    {
      name: TUTORIAL_PROGRESS_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ finished }) => ({ finished }),
      merge: (persisted, current) => ({ ...current, finished: sanitizeFinished(persisted) }),
    },
  ),
);
