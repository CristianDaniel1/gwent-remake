import type { TargetAndTransition } from 'motion/react';

/** Minimum time between two wheel steps, in milliseconds. */
export const WHEEL_STEP_GAP_MS = 120;

/** Minimum wheel movement that counts as a step. */
export const WHEEL_MIN_DELTA = 4;

/** Top of the carousel slides, in container width units. */
export const CAROUSEL_TOP_CQW = 11.5;

/** Top of the carousel slides on upright screens, in container width units. */
export const UPRIGHT_CAROUSEL_TOP_CQW = 9;

/** Width divided by height of a card. */
export const CARD_ASPECT = 410 / 775;

/** Transition of a slide moving between slots and lighting up at the center. */
export const CAROUSEL_SLIDE_TRANSITION = { duration: 0.35, ease: [0.25, 0.8, 0.3, 1] } as const;

/** Exit of a slide removed from the carousel: it drops, tilts and fades like a discarded card. */
export const CAROUSEL_DISCARD_EXIT: TargetAndTransition = {
  opacity: 0,
  y: '9cqw',
  scale: 0.5,
  rotate: -10,
  filter: 'grayscale(0.8) brightness(0.5)',
  transition: {
    duration: 0.6,
    ease: [0.55, -0.2, 0.6, 1],
    opacity: { duration: 0.35, delay: 0.3 },
  },
};

/** Exit of a slide that only scrolled out of view: it fades where it is. */
export const CAROUSEL_LEAVE_EXIT: TargetAndTransition = {
  opacity: 0,
  transition: { duration: 0.2, ease: 'easeOut' },
};

/** Glow around the center slide. */
export const CAROUSEL_CENTER_GLOW = '0 0 3.5cqw 0.4cqw rgba(255, 196, 70, 0.85)';

/** Glow around a side slide under the mouse. */
export const CAROUSEL_HOVER_GLOW = '0 0 1.2cqw 0.1cqw rgba(255, 196, 70, 0.6)';

/** Glow of a slide that is not lit. */
export const CAROUSEL_NO_GLOW = '0 0 0cqw 0cqw rgba(255, 196, 70, 0)';

/** Classes that place the details box under the center slide. */
export const CAROUSEL_DETAILS =
  'absolute touch-pan-y top-[77%] left-[35.35%] w-[29.12cqw] upright:top-[33.5cqw] upright:left-[3%] upright:w-[94%] upright:max-h-[calc(92cqh-35cqw)] upright:overflow-y-auto';

/** Pointer travel that turns a press into a drag, in pixels. */
export const CAROUSEL_DRAG_THRESHOLD_PX = 8;

/** Share of the pointer travel that still moves the slides past the first or last one. */
export const CAROUSEL_EDGE_RESISTANCE = 0.3;

/** How far ahead a flick carries the slides, in seconds of its release speed. */
export const CAROUSEL_FLICK_SECONDS = 0.15;

/** Most slides a flick adds after the release. */
export const CAROUSEL_FLICK_MAX_SLIDES = 1;
