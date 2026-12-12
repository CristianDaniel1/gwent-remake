import type { MatchSummary } from '@gwent/shared';

/** Result of a match or round from the profile's side. */
export type MatchOutcome = MatchSummary['result'];

/** Which matches the history shows: every match or only one result. */
export type HistoryFilter = 'all' | MatchOutcome;

/** A round of a saved match from the profile's side. */
export interface RoundView {
  round: number;
  you: number;
  opponent: number;
  outcome: MatchOutcome;
}
