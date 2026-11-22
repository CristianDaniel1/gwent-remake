/** Why an account may not enter the room of a tournament match. */
export type TournamentMatchErrorCode =
  'TOURNAMENT_MATCH_NOT_FOUND' | 'NOT_YOUR_MATCH' | 'MATCH_NOT_READY';

/** Expected rejection of a player entering a tournament match; the gateway sends its code back. */
export class TournamentMatchError extends Error {
  constructor(readonly code: TournamentMatchErrorCode) {
    super(code);
  }
}
