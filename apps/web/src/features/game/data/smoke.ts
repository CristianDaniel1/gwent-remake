import type { Puff, SmokeTexture } from '../interfaces/animations';

/** Smoke textures the puffs take turns using, so neighbouring puffs never look alike. */
export const SMOKE_TEXTURES: readonly SmokeTexture[] = ['smoke-a', 'smoke-b'];

/** Room around a landing card the dust may fill, in container width units. */
export const DUST_MARGIN_CQW = 3;

/** Dust blown out around a card that lands, uneven on purpose so no two edges look alike, in percent of the card. */
export const DUST_PUFFS: readonly Puff[] = [
  {
    left: 8,
    top: 99,
    size: 90,
    aspect: 2.6,
    rotate: 4,
    spin: -5,
    driftX: -0.5,
    driftY: 0.3,
    delay: 0.02,
  },
  {
    left: 42,
    top: 102,
    size: 105,
    aspect: 3.4,
    rotate: 176,
    spin: 4,
    driftX: -0.1,
    driftY: 0.45,
    delay: 0,
  },
  {
    left: 78,
    top: 100,
    size: 70,
    aspect: 2.2,
    rotate: 12,
    spin: 6,
    driftX: 0.35,
    driftY: 0.3,
    delay: 0.06,
  },
  {
    left: 100,
    top: 95,
    size: 55,
    aspect: 1.8,
    rotate: 35,
    spin: 8,
    driftX: 0.4,
    driftY: 0.4,
    delay: 0.09,
  },
  {
    left: -2,
    top: 96,
    size: 60,
    aspect: 2,
    rotate: 150,
    spin: -7,
    driftX: -0.4,
    driftY: 0.35,
    delay: 0.07,
  },
  {
    left: 30,
    top: -1,
    size: 80,
    aspect: 3,
    rotate: 188,
    spin: -4,
    driftX: -0.25,
    driftY: -0.35,
    delay: 0.05,
  },
  {
    left: 74,
    top: 1,
    size: 60,
    aspect: 2.4,
    rotate: 8,
    spin: 5,
    driftX: 0.3,
    driftY: -0.3,
    delay: 0.1,
  },
  {
    left: 0,
    top: 58,
    size: 100,
    aspect: 3.2,
    rotate: 95,
    spin: -4,
    driftX: -0.5,
    driftY: 0.05,
    delay: 0.03,
  },
  {
    left: -2,
    top: 18,
    size: 55,
    aspect: 2,
    rotate: 80,
    spin: 6,
    driftX: -0.35,
    driftY: -0.25,
    delay: 0.08,
  },
  {
    left: 101,
    top: 40,
    size: 85,
    aspect: 2.8,
    rotate: 262,
    spin: 5,
    driftX: 0.45,
    driftY: -0.05,
    delay: 0.04,
  },
];

/** Smoke that billows around a spy as it lands, in percent of the card. */
export const SPY_PUFFS: readonly Puff[] = [
  { left: 50, top: 50, size: 190, rotate: 0, spin: 30, driftX: 0, driftY: -0.5, delay: 0 },
  { left: 45, top: 65, size: 170, rotate: 120, spin: -35, driftX: -0.3, driftY: -0.2, delay: 0.02 },
  { left: 25, top: 80, size: 150, rotate: 70, spin: -30, driftX: -1.1, driftY: -0.2, delay: 0.05 },
  { left: 75, top: 80, size: 150, rotate: 150, spin: 30, driftX: 1.1, driftY: -0.2, delay: 0.05 },
  { left: 28, top: 35, size: 145, rotate: 220, spin: -25, driftX: -0.9, driftY: -1, delay: 0.1 },
  { left: 72, top: 30, size: 145, rotate: 300, spin: 25, driftX: 0.9, driftY: -1.1, delay: 0.1 },
  { left: 50, top: 95, size: 160, rotate: 110, spin: -20, driftX: 0, driftY: 0.3, delay: 0.07 },
  { left: 55, top: 40, size: 140, rotate: 250, spin: 40, driftX: 0.1, driftY: -1.3, delay: 0.16 },
  { left: 50, top: 60, size: 130, rotate: 330, spin: -40, driftX: 0, driftY: -0.8, delay: 0.24 },
];

/** Green smoke that rises from the grave when a medic revives a unit, in percent of the pile. */
export const MEDIC_PUFFS: readonly Puff[] = [
  { left: 50, top: 75, size: 140, rotate: 0, spin: 20, driftX: 0.2, driftY: -1.2, delay: 0 },
  { left: 25, top: 85, size: 110, rotate: 80, spin: -25, driftX: -0.8, driftY: -0.9, delay: 0.05 },
  { left: 78, top: 82, size: 115, rotate: 160, spin: 25, driftX: 0.9, driftY: -1, delay: 0.08 },
  { left: 35, top: 50, size: 120, rotate: 240, spin: -20, driftX: -0.5, driftY: -1.6, delay: 0.14 },
  { left: 66, top: 45, size: 110, rotate: 310, spin: 22, driftX: 0.6, driftY: -1.8, delay: 0.2 },
  { left: 48, top: 25, size: 100, rotate: 40, spin: -18, driftX: -0.1, driftY: -1.9, delay: 0.3 },
];
