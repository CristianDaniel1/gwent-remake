import type { CoinCrop, CoinFaces } from '../interfaces/notices';

/** Icon of each notice. */
export const NOTICE_ICONS: Record<string, string> = {
  'me-coin': 'notif_me_coin',
  'op-coin': 'notif_op_coin',
  'me-first': 'notif_me_coin',
  'op-first': 'notif_op_coin',
  'round-start': 'notif_round_start',
  'me-turn': 'notif_me_turn',
  'op-turn': 'notif_op_turn',
  'me-pass': 'notif_round_passed',
  'op-pass': 'notif_round_passed',
  'win-round': 'notif_win_round',
  'lose-round': 'notif_lose_round',
  'draw-round': 'notif_draw_round',
  north: 'notif_north',
  monsters: 'notif_monsters',
  scoiatael: 'notif_scoiatael',
  'skellige-me': 'notif_skellige',
  'skellige-op': 'notif_skellige',
};

/** Coin faces of each notice of who starts, tossed or chosen: the side that lands up and the other side. */
export const COIN_TOSS_FACES: Partial<Record<string, CoinFaces>> = {
  'me-coin': { up: 'notif_me_coin', down: 'notif_op_coin' },
  'op-coin': { up: 'notif_op_coin', down: 'notif_me_coin' },
  'me-first': { up: 'notif_me_coin', down: 'notif_op_coin' },
  'op-first': { up: 'notif_op_coin', down: 'notif_me_coin' },
};

/** Background size and position that crop each coin image to the coin itself. */
export const COIN_CROPS: Record<string, CoinCrop> = {
  notif_me_coin: { size: '233%', x: '62.9%', y: '57.5%' },
  notif_op_coin: { size: '235%', x: '64.7%', y: '60.3%' },
};
