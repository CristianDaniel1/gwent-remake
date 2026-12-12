/**
 * Moves the focus to the previous or next button of a menu, wrapping around at the ends.
 *
 * @param menu - Element that holds the menu buttons.
 * @param step - -1 for the previous button, 1 for the next one.
 */
export const focusMenuSibling = (menu: HTMLElement, step: number) => {
  const buttons = [...menu.querySelectorAll<HTMLButtonElement>('button:not([disabled])')];
  if (!buttons.length) return;
  const index = buttons.findIndex((button) => button === document.activeElement);
  const next = index < 0 ? (step > 0 ? 0 : buttons.length - 1) : index + step;
  buttons.at(next % buttons.length)?.focus();
};
