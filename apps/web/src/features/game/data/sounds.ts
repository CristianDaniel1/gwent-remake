import type { SoundKey } from '@/shared/interfaces/audio';
import type { MatchOutcome } from '../interfaces/outcome';

/** Sound of each ability. */
export const ABILITY_SOUNDS: Record<string, SoundKey> = {
  horn: 'horn',
  spy: 'spy',
  medic: 'medic',
  morale: 'morale',
  bond: 'bond',
  decoy: 'decoy',
  scorch: 'scorch',
  muster: 'muster',
  mardroeme: 'mardroeme',
  berserker: 'mardroeme',
  frost: 'frost',
  fog: 'fog',
  rain: 'rain',
  storm: 'fog',
  clear: 'clear',
};

/** Move reasons that play a placement sound. */
export const PLACEMENT_REASONS = new Set(['play', 'muster', 'revive', 'summon']);

/** Sound of each notice that has one. */
export const NOTICE_SOUNDS: Partial<Record<string, SoundKey>> = {
  'me-turn': 'turn_me',
  'op-turn': 'turn_op',
};

/** Sound played when the end screen shows each match outcome. */
export const OUTCOME_SOUNDS: Record<MatchOutcome, SoundKey> = {
  win: 'game_win',
  lose: 'game_lose',
  draw: 'game_lose',
};

/** Sounds of the match end, played by the end screen in a live match. */
export const MATCH_END_SOUNDS: ReadonlySet<SoundKey> = new Set(['game_win', 'game_lose']);
