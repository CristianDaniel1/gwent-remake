import type { MatchSide } from '../interfaces/tournament.interfaces';

/**
 * Finds the side an account plays in a match.
 *
 * @param match - Players of the match.
 * @param profileId - Account to look for.
 * @returns The side, or undefined when the account does not play the match.
 */
export const sideOf = (
  match: { playerAId: string | null; playerBId: string | null },
  profileId?: string,
): MatchSide | undefined => {
  if (!profileId) return undefined;
  if (match.playerAId === profileId) return 'A';
  if (match.playerBId === profileId) return 'B';
  return undefined;
};
