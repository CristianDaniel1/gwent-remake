import { REPLAY_FILE_VERSION, type ReplayFile } from '@gwent/shared';
import type { LocalMatch } from '../interfaces/match';
import type { MatchSetup } from '../interfaces/setup';

/**
 * Builds the replay file of a match against the computer.
 *
 * @param setup - Seed, decks and rules the match started from.
 * @param match - Finished or ongoing local match.
 * @returns The replay file.
 */
export const toReplayFile = (setup: MatchSetup, match: LocalMatch): ReplayFile => ({
  version: REPLAY_FILE_VERSION,
  seed: setup.seed,
  decks: setup.decks,
  mutators: [...(setup.mutators ?? [])],
  actions: match.actions,
  side: match.human,
  names: { p1: '', p2: '' },
  createdAt: new Date().toISOString(),
});
