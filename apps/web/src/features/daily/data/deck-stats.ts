import type { DeckStats } from '@gwent/engine';

/** Deck numbers shown for each side of the challenge, with their icon file. */
export const CHALLENGE_DECK_STATS: readonly {
  key: Exclude<keyof DeckStats, 'total'>;
  icon: string;
}[] = [
  { key: 'units', icon: 'deck_stats_unit' },
  { key: 'specials', icon: 'deck_stats_special' },
  { key: 'heroes', icon: 'deck_stats_hero' },
  { key: 'strength', icon: 'deck_stats_strength' },
];
