/**
 * Tells whether two seats belong to the same signed-in account.
 *
 * @param first - Profile id of one player, if signed in.
 * @param second - Profile id of the other player, if signed in.
 * @returns True when both are signed in with the same account.
 */
export const isSameAccount = (first?: string, second?: string): boolean =>
  !!first && first === second;
