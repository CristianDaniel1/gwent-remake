import { COMBAT_ROWS, FACTIONS } from '@gwent/engine';
import { z } from 'zod';
import { DeckSchema } from '../schemas/deck';

// HTTP API contracts. The server validates requests with these schemas
// (nestjs-zod) and the frontend validates responses with the same ones.

const Uuid = z.uuid();
const IsoDate = z.iso.datetime({ offset: true });

// --- Accounts ---

/** Minimum length of a password. */
export const PASSWORD_MIN_LENGTH = 8;

/** Login name: letters, digits and underscore; unique without telling case apart. */
export const UsernameSchema = z
  .string()
  .trim()
  .min(3)
  .max(20)
  .regex(/^[A-Za-z0-9_]+$/);

export const PasswordSchema = z.string().min(PASSWORD_MIN_LENGTH).max(128);

export const LoginSchema = z.object({ username: UsernameSchema, password: PasswordSchema });
export type Login = z.infer<typeof LoginSchema>;

export const RegisterSchema = LoginSchema.extend({
  /** Profile from before accounts kept by this browser: its decks and history move to the account. */
  claimProfileId: Uuid.optional(),
});
export type Register = z.infer<typeof RegisterSchema>;

export const ProfileSchema = z.object({
  id: Uuid,
  /** Name shown to other players (the username with its casing). */
  name: z.string(),
  /** Login name in lowercase. */
  username: z.string(),
  createdAt: IsoDate,
});
export type Profile = z.infer<typeof ProfileSchema>;

/** Who is signed in on this browser: no profile for a player without an account. */
export const SessionSchema = z.object({ profile: ProfileSchema.optional() });
export type Session = z.infer<typeof SessionSchema>;

// --- Card collection ---

/** Which cards a deck may use: any card (free) or only the cards the account owns. */
export const CARD_MODES = ['free', 'collection'] as const;
export const CardModeSchema = z.enum(CARD_MODES);
export type CardMode = z.infer<typeof CardModeSchema>;

const CardCountSchema = z.tuple([z.number().int().nonnegative(), z.number().int().positive()]);

export const RewardTrackSchema = z.object({
  /** Card the next win with this faction gives; missing when the track is complete. */
  next: z.number().int().nonnegative().optional(),
  /** Cards still to win in this track. */
  remaining: z.number().int().nonnegative(),
});
export type RewardTrack = z.infer<typeof RewardTrackSchema>;

export const CollectionSchema = z.object({
  /** Copies owned of each card, as [cardId, count] pairs (leaders count once). */
  cards: z.array(CardCountSchema),
  tracks: z.record(z.enum(FACTIONS), RewardTrackSchema),
});
export type Collection = z.infer<typeof CollectionSchema>;

// --- Achievements and statistics ---

export const AchievementStatusSchema = z.object({
  /** Engine achievement id. */
  id: z.string(),
  /** How far the account is (never above the goal). */
  progress: z.number().int().nonnegative(),
  goal: z.number().int().positive(),
  /** When it was unlocked; missing while it is locked. */
  unlockedAt: IsoDate.optional(),
});
export type AchievementStatus = z.infer<typeof AchievementStatusSchema>;

export const AchievementListSchema = z.array(AchievementStatusSchema);

const FactionRecordSchema = z.object({
  played: z.number().int().nonnegative(),
  wins: z.number().int().nonnegative(),
});

export const PlayerStatsSchema = z.object({
  /** Matches counted (the latest ones, up to a limit). */
  matches: z.number().int().nonnegative(),
  wins: z.number().int().nonnegative(),
  losses: z.number().int().nonnegative(),
  draws: z.number().int().nonnegative(),
  /** Matches and wins with each faction. */
  factions: z.record(z.enum(FACTIONS), FactionRecordSchema),
  /** Cards played the most, as [cardId, times] pairs, most played first. */
  topCards: z.array(CardCountSchema),
  /** Average rounds per match (0 without matches). */
  averageRounds: z.number().nonnegative(),
  /** Average cards played per match (0 without matches). */
  averageCardsPlayed: z.number().nonnegative(),
});
export type PlayerStats = z.infer<typeof PlayerStatsSchema>;

// --- Campaign ---

export const CampaignProgressSchema = z.object({
  /** Campaign opponents the account already beat. */
  beaten: z.array(z.string()),
});
export type CampaignProgress = z.infer<typeof CampaignProgressSchema>;

// --- Decks ---

export const SaveDeckSchema = z.object({
  name: z.string().trim().min(1).max(60),
  deck: DeckSchema,
});
export type SaveDeck = z.infer<typeof SaveDeckSchema>;

export const DeckRecordSchema = z.object({
  id: Uuid,
  name: z.string(),
  deck: DeckSchema,
  updatedAt: IsoDate,
});
export type DeckRecord = z.infer<typeof DeckRecordSchema>;

// --- Matches ---

const PlayerIdSchema = z.enum(['p1', 'p2']);
const CardIdSchema = z.string().min(1).max(20);

/** Engine actions (same shape as GameAction). Legality is checked by the engine. */
export const GameActionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('REDRAW'), player: PlayerIdSchema, cardId: CardIdSchema }),
  z.object({ type: z.literal('END_REDRAW'), player: PlayerIdSchema }),
  z.object({
    type: z.literal('PLAY_CARD'),
    player: PlayerIdSchema,
    cardId: CardIdSchema,
    row: z.enum(COMBAT_ROWS).optional(),
    targetId: CardIdSchema.optional(),
  }),
  z.object({ type: z.literal('ACTIVATE_LEADER'), player: PlayerIdSchema }),
  z.object({ type: z.literal('PASS'), player: PlayerIdSchema }),
  z.object({
    type: z.literal('CHOOSE'),
    player: PlayerIdSchema,
    optionIds: z.array(z.string().max(20)).max(20),
  }),
]);

/** Match rules chosen before the match (engine mutator ids, e.g. "noLeaders"). */
export const MutatorsSchema = z.array(z.string().min(1).max(30)).max(10);

/** Maximum actions accepted per match (a real match stays well below this). */
export const MAX_MATCH_ACTIONS = 2000;

export const CreateMatchSchema = z.object({
  seed: z.number().int().min(0).max(0xffffffff),
  decks: z.object({ p1: DeckSchema, p2: DeckSchema }),
  /** Extra match rules; missing means none. */
  mutators: MutatorsSchema.optional(),
  /** Every action of the match, in order (the human is always p1). */
  actions: z.array(GameActionSchema).min(1).max(MAX_MATCH_ACTIONS),
  /** Campaign opponent played (p2 must use its deck and rules). */
  campaignOpponent: z.string().min(1).max(40).optional(),
});
export type CreateMatch = z.infer<typeof CreateMatchSchema>;

export const MatchResultSchema = z.enum(['win', 'loss', 'draw']);
export type MatchResultKind = z.infer<typeof MatchResultSchema>;

export const RoundSummarySchema = z.object({
  round: z.number().int(),
  winner: PlayerIdSchema.nullable(),
  scores: z.object({ p1: z.number().int(), p2: z.number().int() }),
});

export const MatchModeSchema = z.enum(['bot', 'online']);
export type MatchMode = z.infer<typeof MatchModeSchema>;

export const MatchSummarySchema = z.object({
  id: Uuid,
  /** Who the opponent was: the bot or another person. */
  mode: MatchModeSchema,
  /** Seat the profile played (against the bot, the human is always p1). */
  side: PlayerIdSchema,
  /** The profile's faction and the opponent's faction. */
  faction: z.string(),
  opponent: z.string(),
  /** Online opponent name (null against the bot). */
  opponentName: z.string().nullable(),
  /** From the profile's point of view. */
  result: MatchResultSchema,
  /** Scores by seat (p1/p2); use `side` to show them from the profile's point of view. */
  rounds: z.array(RoundSummarySchema),
  /** Extra match rules that were on. */
  mutators: MutatorsSchema,
  /** Card the win added to the collection, if any. */
  reward: z.number().int().nonnegative().optional(),
  /** Achievements this record unlocked (only in the answer to recording it). */
  achievements: z.array(z.string()).optional(),
  /** Hero the first win against a campaign opponent gave (only in the answer to recording it). */
  campaignReward: z.number().int().nonnegative().optional(),
  createdAt: IsoDate,
});
export type MatchSummary = z.infer<typeof MatchSummarySchema>;

/** Full match: can be reproduced with createGame(seed, decks) + actions. */
export const MatchDetailSchema = MatchSummarySchema.extend({
  seed: z.number().int(),
  decks: z.object({ p1: DeckSchema, p2: DeckSchema }),
  actions: z.array(GameActionSchema),
});
export type MatchDetail = z.infer<typeof MatchDetailSchema>;

/** Version of the exported replay file format. */
export const REPLAY_FILE_VERSION = 1;

/**
 * Replay file (export/import): everything needed to rebuild the match with the engine,
 * plus a few labels to show while watching it.
 */
export const ReplayFileSchema = CreateMatchSchema.extend({
  version: z.literal(REPLAY_FILE_VERSION),
  /** Seat shown at the bottom by default. */
  side: PlayerIdSchema,
  names: z.object({ p1: z.string().max(40), p2: z.string().max(40) }),
  createdAt: IsoDate.optional(),
});
export type ReplayFile = z.infer<typeof ReplayFileSchema>;

/** Single API error format (AllExceptionsFilter). */
export const ApiErrorSchema = z.object({
  statusCode: z.number().int(),
  /** Stable error code in UPPER_SNAKE_CASE (NOT_FOUND, VALIDATION_ERROR, CONFLICT…). */
  error: z.string(),
  message: z.string(),
  details: z.unknown().optional(),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

// --- Daily challenge ---

/** Sends a won daily challenge: the server rebuilds the match of the day and replays it. */
export const SubmitDailySchema = z.object({
  actions: z.array(GameActionSchema).min(1).max(MAX_MATCH_ACTIONS),
});
export type SubmitDaily = z.infer<typeof SubmitDailySchema>;

export const DailyEntrySchema = z.object({
  /** Position in the day's ranking, starting at 1. */
  rank: z.number().int().positive(),
  name: z.string(),
  score: z.number().int(),
  /** The entry belongs to the profile that asked for the ranking. */
  isYou: z.boolean(),
});
export type DailyEntry = z.infer<typeof DailyEntrySchema>;

export const DailyLeaderboardSchema = z.object({
  date: z.string(),
  entries: z.array(DailyEntrySchema),
  /** The asking profile's entry, also when it is outside the top of the list. */
  you: DailyEntrySchema.optional(),
  /** Card the first win of the day added to the collection (only in the answer to that win). */
  reward: z.number().int().nonnegative().optional(),
  /** Achievements this record unlocked (only in the answer to recording it). */
  achievements: z.array(z.string()).optional(),
});
export type DailyLeaderboard = z.infer<typeof DailyLeaderboardSchema>;
