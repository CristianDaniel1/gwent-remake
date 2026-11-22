// Public engine API. Other packages import only from here.

// Model
export type { GameAction, GameActionType } from './model/actions';
export {
  COMBAT_ROWS,
  FACTIONS,
  type AbilityId,
  type CardDef,
  type CardFaction,
  type CardInstance,
  type CardRow,
  type CardType,
  type CombatRow,
  type DeckList,
  type Faction,
} from './model/card';
export type { GameEvent, GameEventType } from './model/events';
export type { ChoiceOption, HookName, MechanicRef, PendingChoice, Task } from './model/tasks';
export type { MoveReason, Zone } from './model/zones';
export {
  cardDefId,
  opponentOf,
  PLAYER_IDS,
  type CardDefId,
  type CardInstanceId,
  type PlayerId,
} from './model/ids';
export type {
  BoardSide,
  GameFlags,
  GameState,
  MatchResult,
  MutatorId,
  Phase,
  PlayerState,
  RoundResult,
  RowState,
} from './model/state';

// Data
export { allCardDefs, findCardDef, getCardDef } from './data/catalog';
export { DeckListSchema } from './data/deck-schema';
export { PREMADE_DECKS, premadeDecksFor } from './data/premade';
export { findPuzzle, PUZZLES } from './data/puzzles';
export { findLesson, TUTORIAL_LESSONS } from './data/tutorial';

// Rules
export { applyAction, type ActionErrorCode, type ActionResult } from './core/apply-action';
export {
  createGame,
  HAND_SIZE,
  MAX_REDRAWS,
  STARTING_HEALTH,
  type CreateGameOptions,
  type GameUpdate,
} from './core/create-game';
export {
  allowedInFaction,
  copiesInDeck,
  DECK_RULES,
  deckPool,
  deckStats,
  leadersOf,
  validateDeck,
  type DeckIssue,
  type DeckStats,
} from './core/deck-validation';
export { getLegalActions, isLegalAction } from './core/legal-actions';
export { playOptions, unitRows } from './core/play';
export {
  computeBoard,
  type BoardScore,
  type CardPower,
  type RowScore,
  type SideScore,
} from './core/scoring';
export { canPlay, canUseLeader } from './core/turn-flow';
export { naturalSide } from './core/board';
export { defOf, isRegularUnit, locate } from './core/zones';

// Scenarios and puzzles
export {
  scenario,
  ScenarioSpecSchema,
  SideSpecSchema,
  type ScenarioSpec,
  type SideSpec,
} from './core/scenario';
export {
  createPuzzleGame,
  FinalRoundScenarioSchema,
  PUZZLE_LEVELS,
  PUZZLE_OPPONENTS,
  PUZZLE_PLAYER,
  PUZZLE_SOLVER_MAX_NODES,
  puzzleBotSeed,
  puzzleOutcome,
  PuzzleSchema,
  solvePuzzle,
  type Puzzle,
  type PuzzleLevel,
  type PuzzleOpponent,
  type PuzzleOutcome,
  type PuzzleSolution,
} from './puzzles/puzzle';
export {
  ActionPatternSchema,
  createLessonGame,
  matchesPattern,
  TutorialLessonSchema,
  TutorialStepSchema,
  type ActionPattern,
  type TutorialLesson,
  type TutorialStep,
} from './tutorial/tutorial';

// Multiplayer: what each player can see
export { projectEvents, projectFor } from './view/project';

// Bot
export { chooseAiAction, planAiAction } from './ai';
export {
  AI_DIFFICULTIES,
  chooseAiActionFor,
  determinize,
  type AiDifficulty,
  type SearchOptions,
} from './ai/difficulty';

// RNG
export {
  createRngStreams,
  deriveSeed,
  nextUint32,
  randomFrom,
  shuffled,
  type RandomSource,
  type RngCell,
  type RngStreamName,
  type RngStreams,
} from './core/rng';

// Mechanics extension
export {
  allMutatorIds,
  getMutator,
  registerAbility,
  registerFaction,
  registerMutator,
} from './mechanics/registry';
export { FULL_HANDS_EXTRA } from './mechanics/mutators';
export {
  POWER_STAGE,
  type AbilityDefinition,
  type EngineContext,
  type BoardPosition,
  type FactionDefinition,
  type Hook,
  type MutatorDefinition,
  type PlayOption,
  type PowerModifier,
  type RowModifier,
  type RowRef,
} from './mechanics/types';

// Card collection: starter cards, reward tracks and decks checked against the cards owned
export {
  collectionIssues,
  fitToCollection,
  nextReward,
  remainingRewards,
  rewardTrack,
  STARTER_COLLECTION,
  withStarter,
  type CardCounts,
  type CollectionIssue,
} from './collection/collection';

// Achievements: facts of each finished match and the goals measured over them
export {
  ACHIEVEMENTS,
  achievementProgress,
  BIG_ROUND_POINTS,
  CRUSHING_MARGIN,
  findAchievement,
  SPY_MASTER_SPIES,
  VETERAN_WINS,
  type AchievementDef,
  type AchievementProgress,
} from './achievements/achievements';
export {
  MATCH_ORIGINS,
  matchFacts,
  MatchFactsSchema,
  replayMatch,
  type MatchFacts,
  type MatchOrigin,
} from './achievements/facts';

// Campaign: tavern opponents with their decks, bot personalities and hero rewards
export {
  BotPersonalitySchema,
  MOVE_KINDS,
  moveKind,
  NEUTRAL_PERSONALITY,
  type BotPersonality,
  type MoveKind,
} from './ai/personality';
export { buildCampaign, isCampaignOpen, type CampaignOpponent } from './campaign/campaign';
export { CAMPAIGN_OPPONENTS, findCampaignOpponent } from './data/campaign';
