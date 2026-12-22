import { useEffect, useEffectEvent, type RefObject } from 'react';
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
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !onClose || frontDialog() !== dialogRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  });

  useEffect(() => {
    if (!active) return;
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [active]);
};
