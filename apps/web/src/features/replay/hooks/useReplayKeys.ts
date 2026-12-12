import { useEffect, useLayoutEffect, useRef } from 'react';
import { isDialogOpen } from '@/shared/lib/dialog';

interface ReplayKeyInput {
  frame: number;
  last: number;
  toggle: () => void;
  seek: (frame: number) => void;
}

const isTyping = (event: KeyboardEvent) =>
  event.target instanceof Element && !!event.target.closest('input, select, textarea, button');

/**
 * Handles the replay keyboard shortcuts.
 *
 * @param input - Current frame, last frame and playback controls.
 */
export const useReplayKeys = (input: ReplayKeyInput) => {
  const latest = useRef(input);
  useLayoutEffect(() => {
    latest.current = input;
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isTyping(event) || isDialogOpen())
        return;
      const { frame, last, toggle, seek } = latest.current;
      if (event.key === ' ' || event.key === 'Enter') toggle();
      else if (event.key === 'ArrowLeft') seek(frame - 1);
      else if (event.key === 'ArrowRight') seek(frame + 1);
      else if (event.key === 'Home') seek(0);
      else if (event.key === 'End') seek(last);
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
};
