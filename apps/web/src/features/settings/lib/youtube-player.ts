import { reportError } from '@/shared/lib/report-error';
import { YOUTUBE_HOST, YOUTUBE_PLAYER_SIZE } from '../constants/music';
import type { YouTubePlayer, YouTubePlayerEvents } from '../interfaces/music';
import { loadYouTubeApi } from './youtube-api';

interface CreateYouTubePlayerOptions {
  /** Element the player replaces with its iframe. */
  mount: HTMLElement;
  events: YouTubePlayerEvents;
  /** Aborted when the player is no longer wanted, before or after it is created. */
  signal: AbortSignal;
}

const FIRST_INTERACTION_EVENTS = ['pointerdown', 'keydown'] as const;

/**
 * Creates a hidden YouTube player without controls, loading the API first.
 *
 * @param options - Where to mount the player, its event handlers and the signal that cancels it.
 * @returns The player, or null when it was cancelled or YouTube could not load.
 */
export const createYouTubePlayer = async ({
  mount,
  events,
  signal,
}: CreateYouTubePlayerOptions): Promise<YouTubePlayer | null> => {
  try {
    const api = await loadYouTubeApi();
    if (signal.aborted) return null;
    return new api.Player(mount, {
      host: YOUTUBE_HOST,
      width: YOUTUBE_PLAYER_SIZE,
      height: YOUTUBE_PLAYER_SIZE,
      playerVars: { controls: 0, disablekb: 1, playsinline: 1, rel: 0 },
      events,
    });
  } catch (error) {
    reportError('music: create youtube player', error);
    return null;
  }
};

/**
 * Calls back on the next click, tap or key press anywhere on the page.
 *
 * @param onInteract - Called on the interaction.
 * @param signal - Removes the listeners when aborted.
 */
export const listenFirstInteraction = (onInteract: () => void, signal: AbortSignal): void => {
  const options = { capture: true, once: true, signal };
  for (const type of FIRST_INTERACTION_EVENTS) window.addEventListener(type, onInteract, options);
};
