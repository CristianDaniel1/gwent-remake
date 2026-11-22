import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CAMPAIGN_PROGRESS_KEY } from '../constants/campaign';
import type { CampaignProgressState } from '../interfaces/campaign';
import { sanitizeBeaten } from '../lib/campaign-status';

/** Store of the campaign opponents beaten in this browser, for players without an account. */
export const useCampaignStore = create<CampaignProgressState>()(
  persist(
    (set) => ({
      beaten: [],
      markBeaten: (id) =>
        set((current) =>
          current.beaten.includes(id) ? current : { beaten: [...current.beaten, id] },
        ),
    }),
    {
      name: CAMPAIGN_PROGRESS_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ beaten }) => ({ beaten }),
      merge: (persisted, current) => ({ ...current, beaten: sanitizeBeaten(persisted) }),
    },
  ),
);
