import { ASSETS_BASE } from '../constants/assets';

/** Builds the URLs of the images and sounds. */
export const assets = {
  board: () => `${ASSETS_BASE}/img/board.webp`,
  background: (filename: string) => `${ASSETS_BASE}/img/backgrounds/${filename}`,
  cardSm: (filename: string) => `${ASSETS_BASE}/img/sm/${filename}.webp`,
  cardLg: (filename: string) => `${ASSETS_BASE}/img/lg/${filename}.webp`,
  icon: (name: string) => `${ASSETS_BASE}/img/icons/${name}.webp`,
  fx: (name: string) => `${ASSETS_BASE}/img/fx/${name}.webp`,
  sfx: (name: string) => `${ASSETS_BASE}/sfx/${name}.mp3`,
} as const;
