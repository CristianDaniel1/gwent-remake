/** Text classes of each match result. */
export const RESULT_STYLES = {
  win: 'text-gold',
  loss: 'text-danger-light',
  draw: 'text-parchment',
} as const;

/** Classes of the history row of each match result. */
export const HISTORY_ROW_STYLES = {
  win: 'history-row-win',
  loss: 'history-row-loss',
  draw: 'history-row-draw',
} as const;

/** Classes of the round score chip of each round result. */
export const ROUND_CHIP_STYLES = {
  win: 'round-chip-win',
  loss: 'round-chip-loss',
  draw: 'round-chip-draw',
} as const;
