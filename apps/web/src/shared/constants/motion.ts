import { type Transition } from 'motion/react';

/** Transition of a card moving between zones. */
export const CARD_LAYOUT_TRANSITION: Transition = {
  layout: { duration: 0.55, ease: [0.25, 0.8, 0.3, 1] },
};

/** Loop timing of the selected card wave. */
export const SELECT_WAVE_LOOP: Transition = {
  duration: 1.4,
  times: [0, 0.3, 1],
  ease: 'easeOut',
  repeat: Infinity,
  repeatDelay: 0.2,
};

/** Slow zoom of the screen background images. */
export const SCENE_DRIFT: Transition = {
  duration: 30,
  ease: 'easeInOut',
  repeat: Infinity,
  repeatType: 'mirror',
};

/** Entrance and exit of a dialog panel: a short rise and grow. */
export const MODAL_PANEL_ENTER = {
  initial: { opacity: 0, scale: 0.97, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, y: 8 },
  transition: { duration: 0.2, ease: 'easeOut' },
} as const;
