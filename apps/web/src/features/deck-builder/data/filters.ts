import type { CardFilter, FilterIconShape } from '../interfaces/filters';

/** Collection filters, in display order. */
export const CARD_FILTERS = [
  'all',
  'close',
  'ranged',
  'siege',
  'hero',
  'weather',
  'special',
] as const;

/** Shapes of the icon of each collection filter, drawn on a 24×24 grid. */
export const FILTER_ICON_SHAPES: Record<CardFilter, readonly FilterIconShape[]> = {
  all: [
    { path: 'M4 6.5 L14.5 6.5 L14.5 20.5 L4 20.5 Z', outline: true },
    { path: 'M9 3.5 L20 3.5 L20 18 L9 18 Z' },
  ],
  close: [
    {
      path: 'M19.42 4.58 L18.79 7.47 L11.01 15.25 L8.75 12.99 L16.53 5.21 Z M6.34 10.59 L13.41 17.66 L12 19.07 L4.93 12 Z M7.83 14.9 L9.1 16.17 L6.63 18.65 L5.35 17.37 Z M6.34 17.66 L6.27 19.71 L4.22 19.78 L4.29 17.73 Z',
    },
  ],
  ranged: [
    {
      path: 'M16.88 6.27 L17.73 7.12 L6.06 18.79 L5.21 17.94 Z M19.78 4.22 L18.43 9.24 L14.76 5.57 Z M3.16 17.3 L6.7 17.3 L6.7 20.84 L5.64 21.9 L5.64 18.36 L2.1 18.36 Z M2.81 7.05 Q17.3 6.7 16.95 21.19 L15.39 21.33 Q15.54 8.46 2.67 8.61 Z M2.95 7.76 L16.24 21.05 L15.75 21.55 L2.45 8.25 Z',
    },
  ],
  siege: [
    {
      path: 'M3 16.5 L21 16.5 L21 18.5 L3 18.5 Z M9 16.5 L13 9 L14.4 9 L18 16.5 L16.2 16.5 L13.7 11 L10.8 16.5 Z M6.54 16.59 L5.46 15.41 L18.46 3.41 L19.54 4.59 Z M17.3 3.8 A2.2 2.2 0 1 0 21.7 3.8 A2.2 2.2 0 1 0 17.3 3.8 Z M5 20.5 A2 2 0 1 0 9 20.5 A2 2 0 1 0 5 20.5 Z M15 20.5 A2 2 0 1 0 19 20.5 A2 2 0 1 0 15 20.5 Z',
    },
  ],
  hero: [
    {
      path: 'M5 22 L5 11 C5 5.8 8.2 2.5 12 2.5 C15.8 2.5 19 5.8 19 11 L19 22 Z M7 10.5 L17 10.5 L17 12.3 L7 12.3 Z M11.1 14 L12.9 14 L12.9 20 L11.1 20 Z M11.2 2.6 L11.2 0.8 L12.8 0.8 L12.8 2.6 Z',
    },
  ],
  weather: [
    {
      path: 'M7.8 12 A4.2 4.2 0 1 0 16.2 12 A4.2 4.2 0 1 0 7.8 12 Z M16.94 10.36 L22.5 12 L16.94 13.64 Z M16.65 14.33 L18.01 18.01 L14.33 16.65 Z M13.64 16.94 L12 22.5 L10.36 16.94 Z M9.67 16.65 L5.99 18.01 L7.35 14.33 Z M7.06 13.64 L1.5 12 L7.06 10.36 Z M7.35 9.67 L5.99 5.99 L9.67 7.35 Z M10.36 7.06 L12 1.5 L13.64 7.06 Z M14.33 7.35 L18.01 5.99 L16.65 9.67 Z',
    },
  ],
  special: [
    {
      path: 'M4 2.5 L20 2.5 L20 4 L4 4 Z M6.5 4 L17.5 4 L17.5 21.5 L12 17.5 L6.5 21.5 Z M10 10 A2 2 0 1 0 14 10 A2 2 0 1 0 10 10 Z',
    },
  ],
};

/** Translation key of each collection filter. */
export const FILTER_LABELS: Record<CardFilter, string> = {
  all: 'deck.filterAll',
  close: 'deck.filterClose',
  ranged: 'deck.filterRanged',
  siege: 'deck.filterSiege',
  hero: 'deck.filterHero',
  weather: 'deck.filterWeather',
  special: 'deck.filterSpecial',
};
