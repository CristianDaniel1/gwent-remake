import type { HistoryFilter } from '../interfaces/history';

/** Columns of the match history table. */
export const HISTORY_COLUMNS = [
  'date',
  'matchup',
  'opponent',
  'result',
  'rounds',
  'replay',
] as const;

/** Filters of the match history, in order. */
export const HISTORY_FILTERS: readonly HistoryFilter[] = ['all', 'win', 'loss', 'draw'];
