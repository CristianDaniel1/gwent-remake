import { createHash } from 'node:crypto';
import type { CreateMatch } from '@gwent/shared';

/**
 * Identifies a match by what was played, so the same match is not recorded twice.
 *
 * @param match - Seed, decks, mutators and actions.
 * @returns The SHA-256 of the match, in hexadecimal.
 */
export const matchFingerprint = ({ seed, decks, mutators, actions }: CreateMatch): string =>
  createHash('sha256')
    .update(JSON.stringify([seed, decks, mutators ?? [], actions]))
    .digest('hex');
