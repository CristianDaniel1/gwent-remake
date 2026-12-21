import { ROW_H, ROW_W, ROW_X } from '../constants/layout';
import type { BoardLayout, BoardSide, Rect, StatsParts } from '../interfaces/layout';
import { coinRect, laurelRect, uprightRect } from '../lib/layout';

const TOTAL_COINS = { top: [452.5, 331.5], bottom: [453, 733] } as const;

/** Layout over the board artwork, for screens wider than tall. */
export const WIDE_LAYOUT: BoardLayout = {
  areas: {
    hand: [580, 843, 932, 128],
    weather: [142, 445, 279, 138],
    stats: { top: [0, 263, 450, 135], bottom: [0, 666, 450, 135] },
    leader: { top: [140, 82, 101, 135], bottom: [140, 834, 101, 135] },
    leaderActive: { top: [260, 134, 38, 38], bottom: [260, 886, 38, 38] },
    pass: [321, 884, 102, 43],
    opponentHand: [128, 263, 101, 135],
    grave: { top: [1543, 70, 111, 146], bottom: [1543, 826, 111, 146] },
    deck: { top: [1722, 70, 111, 146], bottom: [1722, 825, 111, 146] },
    notification: [0, 464, 1920, 151],
    exit: [19, 27, 38, 38],
    settings: [19, 73, 38, 38],
    music: [19, 119, 38, 38],
    fullscreen: [19, 165, 38, 38],
    help: [19, 211, 38, 38],
    spotlight: [1568, 228, 296, 560],
    sunlight: [300, 0, 1200, 860],
  },
  rows: {
    top: {
      siege: [ROW_X, 5, ROW_W, ROW_H],
      ranged: [ROW_X, 138, ROW_W, ROW_H],
      close: [ROW_X, 271, ROW_W, ROW_H],
    },
    bottom: {
      close: [ROW_X, 422, ROW_W, ROW_H],
      ranged: [ROW_X, 555, ROW_W, ROW_H],
      siege: [ROW_X, 688, ROW_W, ROW_H],
    },
  },
  rowCoins: {
    top: {
      siege: coinRect([536.5, 73]),
      ranged: coinRect([536.5, 204]),
      close: coinRect([536.5, 342.5]),
    },
    bottom: {
      close: coinRect([535.5, 491.5]),
      ranged: coinRect([535.5, 624.5]),
      siege: coinRect([535.5, 762.5]),
    },
  },
  rowFrame: [ROW_X, 0, ROW_W, ROW_H],
  rowParts: {
    special: [ROW_X + 51, 0, 144, ROW_H],
    cards: [ROW_X + 201, 0, 803, ROW_H],
    weather: [ROW_X + 58, 6, 950, ROW_H],
  },
  statsParts: {
    top: {
      ring: [118, 270, 118, 120],
      shield: [98, 272, 50, 54],
      name: [248, 278, 190, 26],
      faction: [248, 304, 190, 24],
      handCount: [248, 336, 72, 42],
      gems: [
        [366, 337, 40, 40],
        [324, 337, 40, 40],
      ],
      total: coinRect(TOTAL_COINS.top, 54),
      laurel: laurelRect(TOTAL_COINS.top),
    },
    bottom: {
      ring: [118, 672, 118, 120],
      shield: [98, 742, 50, 54],
      name: [248, 734, 190, 26],
      faction: [248, 760, 190, 24],
      handCount: [248, 680, 72, 42],
      gems: [
        [366, 681, 40, 40],
        [324, 681, 40, 40],
      ],
      total: coinRect(TOTAL_COINS.bottom, 54),
      laurel: laurelRect(TOTAL_COINS.bottom),
    },
  },
};

const UPRIGHT_STRIP_TOPS: Record<BoardSide, number> = { top: 0, bottom: 1428 };

const uprightStats = (side: BoardSide): StatsParts => {
  const top = UPRIGHT_STRIP_TOPS[side];
  return {
    ring: uprightRect([122, top + 16, 112, 118]),
    shield: uprightRect([110, top + 88, 52, 56]),
    name: uprightRect([250, top + 8, 290, 46]),
    faction: uprightRect([250, top + 54, 290, 36]),
    handCount: uprightRect([250, top + 94, 100, 50]),
    gems: [uprightRect([424, top + 94, 50, 50]), uprightRect([370, top + 94, 50, 50])],
    total: uprightRect([575, top + 30, 94, 94]),
    laurel: uprightRect([530, top + 20, 184, 140]),
  };
};

const uprightSides = ([left, top, width, height]: Rect) => ({
  top: uprightRect([left, UPRIGHT_STRIP_TOPS.top + top, width, height]),
  bottom: uprightRect([left, UPRIGHT_STRIP_TOPS.bottom + top, width, height]),
});

const uprightRow = (top: number) => uprightRect([0, top, 1000, 182]);
const uprightCoin = (rowTop: number) => uprightRect([8, rowTop + 48, 86, 86]);

/** Layout for tall screens: a strip for each player, full-width rows and the hand at the bottom. */
export const UPRIGHT_LAYOUT: BoardLayout = {
  areas: {
    hand: uprightRect([10, 1584, 980, 210]),
    weather: uprightRect([10, 718, 336, 142]),
    stats: uprightSides([0, 0, 1000, 150]),
    leader: uprightSides([6, 4, 100, 142]),
    leaderActive: uprightSides([76, 0, 44, 44]),
    pass: uprightRect([724, 734, 262, 110]),
    opponentHand: uprightRect([250, 0, 100, 142]),
    grave: uprightSides([742, 4, 100, 142]),
    deck: uprightSides([880, 4, 100, 142]),
    notification: uprightRect([0, 680, 1000, 220]),
    exit: uprightRect([370, 738, 58, 58]),
    settings: uprightRect([456, 738, 58, 58]),
    music: uprightRect([542, 738, 58, 58]),
    fullscreen: uprightRect([628, 738, 58, 58]),
    help: uprightRect([370, 802, 58, 58]),
    spotlight: uprightRect([290, 400, 420, 794]),
    sunlight: uprightRect([0, 0, 1000, 1430]),
  },
  rows: {
    top: { siege: uprightRow(156), ranged: uprightRow(342), close: uprightRow(528) },
    bottom: { close: uprightRow(868), ranged: uprightRow(1054), siege: uprightRow(1240) },
  },
  rowCoins: {
    top: { siege: uprightCoin(156), ranged: uprightCoin(342), close: uprightCoin(528) },
    bottom: { close: uprightCoin(868), ranged: uprightCoin(1054), siege: uprightCoin(1240) },
  },
  rowFrame: uprightRow(0),
  rowParts: {
    special: uprightRect([102, 0, 152, 182]),
    cards: uprightRect([260, 0, 734, 182]),
    weather: uprightRect([102, 0, 892, 182]),
  },
  statsParts: { top: uprightStats('top'), bottom: uprightStats('bottom') },
};

/** Rectangles of the enlarged card and its abilities box beside the wide board. */
export const PREVIEW = {
  card: WIDE_LAYOUT.areas.spotlight,
  info: [1520, 796, 392, 0],
} as const satisfies Record<string, Rect>;

/** Pieces of the board artwork reused by the upright board. */
export const BOARD_ART = {
  wood: [1530, 230, 320, 580],
  weather: [133, 438, 294, 160],
  special: [569, 440, 132, 112],
  pile: [1544, 70, 112, 146],
  rows: {
    close: [840, 440, 540, 112],
    ranged: [840, 573, 540, 112],
    siege: [840, 708, 540, 112],
  },
} as const satisfies Record<string, Rect | Record<string, Rect>>;
