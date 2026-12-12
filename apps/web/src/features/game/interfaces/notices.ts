import type { PlayerId } from '@gwent/engine';

export interface Notice {
  key: string;
  icon: string;
}

/** Notices of a move and who has the turn after it. */
export interface MoveNotices {
  notices: Notice[];
  lastTurn: PlayerId | null;
}

export interface CoinFaces {
  up: string;
  down: string;
}

export interface CoinCrop {
  size: string;
  x: string;
  y: string;
}
