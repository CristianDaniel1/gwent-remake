import type {
  MatchDecision,
  Prisma,
  TournamentMatchStatus,
} from '../../../generated/prisma/client';
import type { TOURNAMENT_SELECT } from '../constants/tournaments.constants';

/** One match of a bracket, as the bracket rules see it. */
export interface BracketMatch {
  round: number;
  slot: number;
  playerAId: string | null;
  playerBId: string | null;
  status: TournamentMatchStatus;
  winnerId: string | null;
  decidedBy: MatchDecision | null;
  readyAt: Date | null;
}

/** A bracket after a change: every match and the champion once the final is decided. */
export interface BracketUpdate {
  matches: BracketMatch[];
  championId?: string;
}

/** Side of a match: A plays p1 in the room, B plays p2. */
export type MatchSide = 'A' | 'B';

/** A tournament with its players and matches, as read from the database. */
export type TournamentRow = Prisma.TournamentGetPayload<{ select: typeof TOURNAMENT_SELECT }>;

/** What a player needs to enter the room of a tournament match. */
export interface MatchEntry {
  tournamentCode: string;
  /** Room seat of the player. */
  seat: 'p1' | 'p2';
  mutators: string[];
  cardMode: 'free' | 'collection';
}

/**
 * Tells the tournaments how a match played in a room ended. The rooms only know this interface,
 * so they can be tested without a database.
 */
export interface TournamentReporter {
  reportResult(matchId: string, winnerId: string | null): Promise<void>;
}

/** Tells the current moment (injectable so tests control the walkover deadline). */
export interface TournamentClock {
  now(): Date;
}

/** What happened when the host asked to start a tournament. */
export type StartOutcome = 'started' | 'not-open' | 'too-few-players';
