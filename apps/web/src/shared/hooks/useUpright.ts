import { useSyncExternalStore } from 'react';
import { UPRIGHT_QUERY } from '../constants/screen';

const uprightMedia =
  typeof window.matchMedia === 'function' ? window.matchMedia(UPRIGHT_QUERY) : undefined;

const subscribe = (onChange: () => void) => {
  uprightMedia?.addEventListener('change', onChange);
  return () => uprightMedia?.removeEventListener('change', onChange);
};

const isUpright = () => uprightMedia?.matches ?? false;

/**
 * Follows whether the screen is taller than wide, as a phone held upright.
 *
 * @returns True while the upright layout applies.
 */
export const useUpright = () => useSyncExternalStore(subscribe, isUpright);
