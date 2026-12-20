import type { GameState } from '@gwent/engine';
import { useEffect } from 'react';
import { preloadImages } from '@/shared/lib/preload-images';
import { matchImages } from '../lib/match-images';

const URL_SEPARATOR = ' ';

/**
 * Downloads the card art and overlays of a match ahead of time, running again only when new cards are revealed.
 *
 * @param state - State of the match on screen.
 */
export const useMatchImagePreload = (state: GameState) => {
  const urls = matchImages(state).join(URL_SEPARATOR);

  useEffect(() => preloadImages(urls.split(URL_SEPARATOR)), [urls]);
};
