import type { KeyboardEvent } from 'react';
import { ARROW_STEPS } from '../data/arrow-steps';

/**
 * Moves the selection and the focus of a group of buttons with the arrow keys, wrapping around at
 * the ends.
 *
 * @param event - Key pressed inside the element that holds one button per option.
 * @param options - Options, in the order of the buttons.
 * @param current - Selected option.
 * @param onChange - Selects an option.
 */
export const selectWithArrows = <T>(
  event: KeyboardEvent<HTMLElement>,
  options: readonly T[],
  current: T,
  onChange: (option: T) => void,
) => {
  const step = ARROW_STEPS[event.key];
  if (!step) return;
  const nextIndex = (options.indexOf(current) + step + options.length) % options.length;
  const next = options[nextIndex];
  if (next === undefined) return;
  event.preventDefault();
  onChange(next);
  event.currentTarget.querySelectorAll('button')[nextIndex]?.focus();
};
