/** Minimum time between two wheel steps, in milliseconds. */
export const WHEEL_STEP_GAP_MS = 120;

/** Minimum wheel movement that counts as a step. */
export const WHEEL_MIN_DELTA = 4;

/** Top of the carousel slides, in container width units. */
export const CAROUSEL_TOP_CQW = 11.5;

/** Width divided by height of a card. */
export const CARD_ASPECT = 410 / 775;

/** Transition of a slide moving between slots and lighting up at the center. */
export const CAROUSEL_SLIDE_TRANSITION = { duration: 0.35, ease: [0.25, 0.8, 0.3, 1] } as const;

/** Glow around the center slide. */
export const CAROUSEL_CENTER_GLOW = '0 0 3.5cqw 0.4cqw rgba(255, 196, 70, 0.85)';

/** Glow around a side slide under the mouse. */
export const CAROUSEL_HOVER_GLOW = '0 0 1.2cqw 0.1cqw rgba(255, 196, 70, 0.6)';

/** Glow of a slide that is not lit. */
export const CAROUSEL_NO_GLOW = '0 0 0cqw 0cqw rgba(255, 196, 70, 0)';

/** Classes that place the details box under the center slide. */
export const CAROUSEL_DETAILS = 'absolute top-[77%] left-[35.35%] w-[29.12cqw]';
