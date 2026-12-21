import type { CombatRow } from '@gwent/engine';

export type Rect = readonly [left: number, top: number, width: number, height: number];

export type BoardSide = 'top' | 'bottom';

type SideRects = Readonly<Record<BoardSide, Rect>>;

export interface RowParts {
  special: Rect;
  cards: Rect;
  weather: Rect;
}

export interface StatsParts {
  ring: Rect;
  shield: Rect;
  name: Rect;
  faction: Rect;
  handCount: Rect;
  gems: readonly [Rect, Rect];
  total: Rect;
  laurel: Rect;
}

export interface BoardAreas {
  hand: Rect;
  weather: Rect;
  stats: SideRects;
  leader: SideRects;
  leaderActive: SideRects;
  pass: Rect;
  opponentHand: Rect;
  grave: SideRects;
  deck: SideRects;
  notification: Rect;
  exit: Rect;
  settings: Rect;
  music: Rect;
  fullscreen: Rect;
  help: Rect;
  spotlight: Rect;
  sunlight: Rect;
}

/** Where everything is drawn on the board, in stage pixels. */
export interface BoardLayout {
  areas: BoardAreas;
  rows: Readonly<Record<BoardSide, Readonly<Record<CombatRow, Rect>>>>;
  rowCoins: Readonly<Record<BoardSide, Readonly<Record<CombatRow, Rect>>>>;
  /** Reference rectangle of a row for its parts. */
  rowFrame: Rect;
  rowParts: RowParts;
  statsParts: Readonly<Record<BoardSide, StatsParts>>;
}
