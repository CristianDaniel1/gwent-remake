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
