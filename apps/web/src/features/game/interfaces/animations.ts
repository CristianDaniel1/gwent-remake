import type { PlayerId, CombatRow, CardInstanceId, Zone } from '@gwent/engine';

export type AbilityAnimation = 'bond' | 'horn' | 'medic' | 'morale' | 'muster' | 'spy';

export interface RowAnimation {
  side: PlayerId;
  row: CombatRow;
  anim: AbilityAnimation;
}

export interface MoveAnimations {
  cards: Partial<Record<CardInstanceId, AbilityAnimation>>;
  rows: RowAnimation[];
  heroes: CardInstanceId[];
  landings: CardInstanceId[];
  graves: PlayerId[];
  sunlight: boolean;
}

export interface Flight {
  cardId: CardInstanceId;
  zone: Zone;
}

export interface Puff {
  left: number;
  top: number;
  size: number;
  aspect?: number;
  rotate: number;
  spin: number;
  driftX: number;
  driftY: number;
  delay: number;
}

export type SmokeTexture = 'smoke-a' | 'smoke-b';
