import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { frontDialog } from '../lib/dialog';

/**
 * Closes a dialog with Escape while it is the one in front.
 *
 * @param dialogRef - Dialog element.
 * @param active - Whether the dialog is on screen and not closing.
 * @param onClose - Closes the dialog; without it Escape does nothing.
 */
export const useDialogEscape = (
  dialogRef: RefObject<HTMLElement | null>,
  active: boolean,
  onClose?: () => void,
) => {
  const latest = useRef(onClose);
  useLayoutEffect(() => {
    latest.current = onClose;
  });

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const close = latest.current;
      if (event.key !== 'Escape' || !close || frontDialog() !== dialogRef.current) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [active, dialogRef]);
};
