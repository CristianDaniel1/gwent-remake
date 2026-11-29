import { useEffect, type RefObject } from 'react';

/**
 * Moves the focus into a dialog when it opens and gives it back to the element that had it when
 * the dialog closes.
 *
 * @param dialogRef - Dialog element, focusable with `tabIndex={-1}`.
 */
export const useDialogFocus = (dialogRef: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (dialog && !dialog.contains(document.activeElement)) dialog.focus({ preventScroll: true });
    return () => {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [dialogRef]);
};
