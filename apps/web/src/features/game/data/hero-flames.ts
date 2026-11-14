import type { Ember, SmokePuff } from '../interfaces/hero-flames';

/** Border of a card from the bottom center to the top center, going left, on a 70×100 grid. */
export const HERO_FLAME_LEFT_PATH = 'M35 99 H5 Q1 99 1 95 V5 Q1 1 5 1 H35';

/** Border of a card from the bottom center to the top center, going right, on a 70×100 grid. */
export const HERO_FLAME_RIGHT_PATH = 'M35 99 H65 Q69 99 69 95 V5 Q69 1 65 1 H35';

/** Smoke puffs that rise from the burning border, in percent of the card. */
export const HERO_SMOKE_PUFFS: readonly SmokePuff[] = [
  { left: 5, top: 85, size: 55, delay: 0.25 },
  { left: 60, top: 80, size: 50, delay: 0.3 },
  { left: 0, top: 45, size: 60, delay: 0.4 },
  { left: 65, top: 40, size: 55, delay: 0.45 },
  { left: 30, top: 5, size: 65, delay: 0.55 },
  { left: 35, top: 60, size: 45, delay: 0.5 },
  { left: 20, top: 30, size: 55, delay: 0.35 },
  { left: 50, top: 20, size: 50, delay: 0.3 },
];

/** Embers that fly off the burning border: start in percent of the card, drift in container width units. */
export const HERO_EMBERS: readonly Ember[] = [
  { left: 8, top: 92, driftX: -0.6, driftY: -1.8, delay: 0.1 },
  { left: 90, top: 88, driftX: 0.8, driftY: -2.2, delay: 0.15 },
  { left: 2, top: 55, driftX: -1.2, driftY: -1.4, delay: 0.25 },
  { left: 97, top: 50, driftX: 1.1, driftY: -1.6, delay: 0.3 },
  { left: 4, top: 20, driftX: -0.8, driftY: -2, delay: 0.4 },
  { left: 95, top: 15, driftX: 0.7, driftY: -2.4, delay: 0.42 },
  { left: 45, top: 2, driftX: -0.2, driftY: -2.6, delay: 0.5 },
  { left: 60, top: 3, driftX: 0.4, driftY: -2.2, delay: 0.55 },
];
