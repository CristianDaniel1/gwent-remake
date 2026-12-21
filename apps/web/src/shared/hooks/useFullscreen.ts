import { useSyncExternalStore } from 'react';
import { reportError } from '../lib/report-error';

const subscribe = (onChange: () => void) => {
  document.addEventListener('fullscreenchange', onChange);
  return () => document.removeEventListener('fullscreenchange', onChange);
};

const isFullscreen = () => !!document.fullscreenElement;

const toggle = async () => {
  try {
    if (isFullscreen()) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch (error) {
    reportError('screen: toggle fullscreen', error);
  }
};

/**
 * Follows and changes whether the game fills the whole screen.
 *
 * @returns Whether the browser supports it, the current state and a function to switch it.
 */
export const useFullscreen = () => ({
  supported: !!document.fullscreenEnabled,
  active: useSyncExternalStore(subscribe, isFullscreen),
  toggle,
});
