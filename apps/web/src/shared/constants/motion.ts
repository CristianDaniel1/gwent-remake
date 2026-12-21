import type { Transition } from 'motion/react';

/** Time a card takes to move between zones, in seconds. */
export const CARD_LAYOUT_SECONDS = 0.55;

/** Easing of a card moving between zones: fast, then a long settle. */
export const CARD_LAYOUT_EASE = [0.25, 0.8, 0.3, 1] as const;

/** Transition of a card moving between zones. */
export const CARD_LAYOUT_TRANSITION: Transition = {
  layout: { duration: CARD_LAYOUT_SECONDS, ease: CARD_LAYOUT_EASE },
};

/** Loop timing of the selected card wave. */
export const SELECT_WAVE_LOOP: Transition = {
  duration: 1.4,
  times: [0, 0.3, 1],
  ease: 'easeOut',
  repeat: Infinity,
  repeatDelay: 0.2,
};

/** Entrance and exit of a dialog panel: a short rise and grow. */
export const MODAL_PANEL_ENTER = {
  initial: { opacity: 0, scale: 0.97, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, y: 8 },
  transition: { duration: 0.2, ease: 'easeOut' },
} as const;
