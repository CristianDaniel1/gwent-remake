import type { PlayerStats } from '@gwent/shared';

/**
 * Formats the share of matches won.
 *
 * @param stats - Statistics of the account.
 * @returns The percentage with a percent sign, or a dash without matches.
 */
export const winRateText = ({ matches, wins }: PlayerStats) =>
  matches ? `${Math.round((wins / matches) * 100)}%` : '—';
