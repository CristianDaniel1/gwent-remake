import type { Slot } from '../interfaces/carousel';

/** Invisible slot where slides wait outside the carousel. */
export const HIDDEN_SLOT: Slot = { x: 92, w: 9, opacity: 0 };

/** Slot of the slide at the center, the size every slide is drawn at before scaling. */
export const CENTER_SLOT: Slot = { x: 50, w: 16.1, opacity: 1 };

/** Position and width of the carousel slides by distance to the center. */
export const SLOTS: readonly Slot[] = [
  CENTER_SLOT,
  { x: 66.5, w: 13.75, opacity: 1 },
  { x: 81, w: 11.3, opacity: 1 },
  HIDDEN_SLOT,
];

/** Largest distance to the center that is drawn. */
export const VISIBLE_DISTANCE = SLOTS.length - 1;

/** Keys that move the carousel to the previous slide. */
export const CAROUSEL_PREVIOUS_KEYS = new Set(['ArrowLeft', 'a']);

/** Keys that move the carousel to the next slide. */
export const CAROUSEL_NEXT_KEYS = new Set(['ArrowRight', 'd']);

/** Keys that move the focus to the carousel buttons. */
export const CAROUSEL_FOOTER_KEYS = new Set(['ArrowDown', 's']);

/** Keys that move the focus back to the carousel slides. */
export const CAROUSEL_CARDS_KEYS = new Set(['ArrowUp', 'w']);

/** Keys that pick the center slide. */
export const CAROUSEL_CONFIRM_KEYS = new Set(['Enter', ' ']);

/** Keys that close the carousel. */
export const CAROUSEL_CLOSE_KEYS = new Set(['Escape', 'q', 'Backspace']);
