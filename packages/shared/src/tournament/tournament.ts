import { z } from 'zod';
import { CardModeSchema, MutatorsSchema } from '../api/schemas';
import { EnterRoomSchema, ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '../socket/events';

// Tournament contracts: an elimination bracket between friends, each match played in a room.

const Uuid = z.uuid();
const IsoDate = z.iso.datetime({ offset: true });

/** Places a host may open in a tournament. */
export const TOURNAMENT_SLOTS = [4, 8] as const;

/** Fewest players needed to start a tournament. */
export const TOURNAMENT_MIN_PLAYERS = 2;

/** Time after a match is ready before a player who came may claim it by walkover, in milliseconds. */
export const TOURNAMENT_NO_SHOW_MS = 10 * 60_000;

/** Tournament code: same alphabet and length as a room code (lowercase is accepted). */
export const TournamentCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .length(ROOM_CODE_LENGTH)
  .regex(new RegExp('^[' + ROOM_CODE_ALPHABET + ']+$'));

export const CreateTournamentSchema = z.object({
  name: z.string().trim().min(1).max(40),
  slots: z.union([z.literal(TOURNAMENT_SLOTS[0]), z.literal(TOURNAMENT_SLOTS[1])]),
  /** Match rules of every match; missing means none. */
  mutators: MutatorsSchema.optional(),
  /** Cards the decks may use; missing means free. */
  cardMode: CardModeSchema.optional(),
});
export type CreateTournament = z.infer<typeof CreateTournamentSchema>;

/** The host gives a match to one of its players (the other did not come). */
export const WalkoverSchema = z.object({ winnerId: Uuid });
export type Walkover = z.infer<typeof WalkoverSchema>;

export const TOURNAMENT_STATUSES = ['open', 'running', 'finished'] as const;
export type TournamentStatus = (typeof TOURNAMENT_STATUSES)[number];

/** pending: waiting for a player from the previous round; ready: both known, to be played. */
export const TOURNAMENT_MATCH_STATUSES = ['pending', 'ready', 'finished'] as const;
export type TournamentMatchStatus = (typeof TOURNAMENT_MATCH_STATUSES)[number];

export const TournamentPlayerSchema = z.object({ id: Uuid, name: z.string() });
export type TournamentPlayer = z.infer<typeof TournamentPlayerSchema>;

export const TournamentMatchSchema = z.object({
  id: Uuid,
  /** 1 = first round; the last round is the final. */
  round: z.number().int().positive(),
  /** Position in the round, from the top of the bracket. */
  slot: z.number().int().nonnegative(),
  status: z.enum(TOURNAMENT_MATCH_STATUSES),
  /** Player of the upper side (p1 in the room); missing while unknown. */
  playerA: TournamentPlayerSchema.optional(),
  /** Player of the lower side (p2 in the room); missing while unknown or for a bye. */
  playerB: TournamentPlayerSchema.optional(),
  winnerId: Uuid.optional(),
  /** How it was decided without a full match: a bye or a walkover. */
  decidedBy: z.enum(['bye', 'walkover']).optional(),
  /** When both players became known. */
  readyAt: IsoDate.optional(),
  /** Which players already entered the room of the match. */
  arrived: z.object({ a: z.boolean(), b: z.boolean() }),
});
export type TournamentMatch = z.infer<typeof TournamentMatchSchema>;

export const TournamentSchema = z.object({
  code: z.string(),
  name: z.string(),
  hostId: Uuid,
  slots: z.number().int().positive(),
  mutators: MutatorsSchema,
  cardMode: CardModeSchema,
  status: z.enum(TOURNAMENT_STATUSES),
  players: z.array(TournamentPlayerSchema),
  /** Every match of the bracket, by round and slot (empty while open). */
  matches: z.array(TournamentMatchSchema),
  winnerId: Uuid.optional(),
  createdAt: IsoDate,
});
export type Tournament = z.infer<typeof TournamentSchema>;

export const TournamentSummarySchema = z.object({
  code: z.string(),
  name: z.string(),
  status: z.enum(TOURNAMENT_STATUSES),
  players: z.number().int().nonnegative(),
  slots: z.number().int().positive(),
  createdAt: IsoDate,
});
export type TournamentSummary = z.infer<typeof TournamentSummarySchema>;

/** Enters the room of a tournament match (the account is read from the session). */
export const PlayTournamentMatchSchema = EnterRoomSchema.extend({ matchId: Uuid });
export type PlayTournamentMatch = z.infer<typeof PlayTournamentMatchSchema>;
