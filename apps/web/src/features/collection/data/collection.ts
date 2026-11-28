import { FACTIONS } from '@gwent/engine';
import type { CardFilter, CardGroup, CollectionTab } from '../interfaces/collection';

/** Tabs of the "my cards" page, in order. */
export const COLLECTION_TABS: readonly CollectionTab[] = ['owned', 'tracks'];

/** Card groups, in the order the page shows them. */
export const CARD_GROUPS: readonly CardGroup[] = [...FACTIONS, 'neutral', 'special'];

/** Filters of the "my cards" tab, in order. */
export const CARD_FILTERS: readonly CardFilter[] = ['all', ...CARD_GROUPS];

/** Icon file of the filters that have no faction shield. */
export const CARD_FILTER_ICONS: Record<'all' | 'neutral' | 'special', string> = {
  all: 'deck_stats_count',
  neutral: 'deck_stats_unit',
  special: 'deck_stats_special',
};
