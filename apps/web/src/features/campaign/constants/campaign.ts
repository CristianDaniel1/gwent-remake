import type { Transition } from 'motion/react';

/** Local storage key of the campaign progress of a player without an account. */
export const CAMPAIGN_PROGRESS_KEY = 'gwent:campaign';

/** Highest number of skulls a difficulty can show. */
export const MAX_DIFFICULTY_SKULLS = 3;

/** Transition of the opponent details when another opponent is picked. */
export const OPPONENT_DETAILS_TRANSITION: Transition = { duration: 0.35, ease: 'easeOut' };

/** Horizontal shift of the opponent details as they enter and leave, in pixels. */
export const OPPONENT_DETAILS_SHIFT_PX = 30;
