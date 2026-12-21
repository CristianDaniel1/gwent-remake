import { CARD_LAYOUT_EASE, CARD_LAYOUT_SECONDS } from '@/shared/constants/motion';
import { easedTimeAt } from '@/shared/lib/motion';

/** Time the opponent's played card stays enlarged, in milliseconds. */
export const SPOTLIGHT_MS = 1100;

/** Longest wait for the art of the opponent's card to be decoded before it is shown, in milliseconds. */
export const SPOTLIGHT_DECODE_MS = 150;

/** Time destroyed units burn before leaving the board, in milliseconds. */
export const BURN_MS = 750;

/** Duration of an ability animation, in milliseconds. */
export const ABILITY_ANIMATION_MS = 1300;

/** Time a played card takes to reach its place, in milliseconds. */
export const LANDING_MS = 650;

/** Time a card stays over its pile before flying out, in milliseconds. */
export const TAKEOFF_MS = 80;

/** Time a card takes to fly into a pile, in milliseconds. */
export const FLIGHT_MS = 700;

/** Time each notice stays on screen, in milliseconds. */
export const NOTICE_MS = 1400;

/** Time a coin toss notice stays on screen, flip included, in milliseconds. */
export const COIN_NOTICE_MS = 2700;

/** Duration of the coin flip, in seconds. */
export const COIN_FLIP_SECONDS = 1.2;

/** Time the pass key must be held to pass, in milliseconds. */
export const PASS_HOLD_MS = 1000;

/** Gap between the sounds of one move, in milliseconds. */
export const STAGGER_MS = 180;

/** Time destroyed units burn, in seconds. */
export const BURN_SECONDS = BURN_MS / 1000;

/** Wait before the hero flames start, so the card lands first, in seconds. */
export const HERO_FLAME_DELAY_SECONDS = 0.25;

/** Time the hero flames take to run around the card border, in seconds. */
export const HERO_FLAME_RUN_SECONDS = 0.55;

/** Time the hero card border burns, flames running included, in seconds. */
export const HERO_FLAME_BURN_SECONDS = 1;

/** Time each hero smoke puff rises, in seconds. */
export const HERO_SMOKE_SECONDS = 0.8;

/** Time each hero ember flies, in seconds. */
export const HERO_EMBER_SECONDS = 0.55;

/** Share of its flight a played card covers before it looks like it touches the board. */
export const CARD_TOUCHDOWN_PROGRESS = 0.95;

/** Wait before the dust flies: the moment the played card touches the board, in seconds. */
export const DUST_DELAY_SECONDS =
  CARD_LAYOUT_SECONDS * easedTimeAt(CARD_LAYOUT_EASE, CARD_TOUCHDOWN_PROGRESS);

/** Time each dust gust of a landing card spreads over the board, in seconds. */
export const DUST_SECONDS = 0.95;

/** Wait before the spy smoke billows, in seconds. */
export const SPY_SMOKE_DELAY_SECONDS = 0.1;

/** Time each spy smoke puff billows, in seconds. */
export const SPY_SMOKE_SECONDS = 1.7;

/** Time each medic smoke puff rises from the grave, in seconds. */
export const MEDIC_SMOKE_SECONDS = 1.8;
