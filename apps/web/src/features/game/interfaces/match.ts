import type { GameAction, AiDifficulty, GameState, PlayerId, RandomSource } from '@gwent/engine';
import type { MatchSetup } from './setup';

export interface MatchBase {
  state: GameState;
  human: PlayerId;
  opponent: PlayerId;
}

/** How a match against the computer was created: a regular match, a puzzle or a lesson. */
export type MatchOrigin =
  | { kind: 'setup'; setup: MatchSetup }
  | { kind: 'daily'; setup: MatchSetup }
  | { kind: 'puzzle'; puzzleId: string }
  | { kind: 'lesson'; lessonId: string };

/** Decides which of the human's legal actions the board offers. */
export type ActionFilter = (action: GameAction, state: GameState) => boolean;

export interface LocalMatch extends MatchBase {
  mode: 'local';
  origin: MatchOrigin;
  botRandom: RandomSource;
  difficulty: AiDifficulty;
  actions: GameAction[];
}

export interface OnlineMatch extends MatchBase {
  mode: 'online';
  opponentName: string;
  /**
   * Sends an action to the server.
   *
   * @param action - Action to send.
   * @returns Resolves with false when the server refuses it.
   */
  send(action: GameAction): Promise<boolean>;
  awaiting: boolean;
}

export type Match = LocalMatch | OnlineMatch;

export interface ReadOnlyMatch extends MatchBase {
  mode: 'replay' | 'spectate';
  humanName: string;
  opponentName: string;
}

export type BoardMatch = Match | ReadOnlyMatch;
