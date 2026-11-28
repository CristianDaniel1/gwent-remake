import type { GameStore } from '../interfaces/game-store';

/**
 * Tells whether notices are on screen or held until the last move finishes landing.
 *
 * @param store - Game store state.
 * @returns True while the board still has notices to show.
 */
export const selectNoticesPending = (store: GameStore): boolean =>
  !!store.notices.length || store.settling;
