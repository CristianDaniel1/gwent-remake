import type { PlayerId } from '@gwent/engine';
import type { ShownEmote } from '../interfaces/online';

/** Reactions on screen when nobody has reacted. */
export const NO_EMOTES: Readonly<Record<PlayerId, ShownEmote | null>> = { p1: null, p2: null };

/** Time a reaction bubble stays on screen, in milliseconds. */
export const EMOTE_DISPLAY_MS = 2000;

/** Time the reaction button stays disabled after sending one, in milliseconds. */
export const EMOTE_COOLDOWN_MS = 2000;
