import { generatePath } from 'react-router';

/** Query parameter of the main menu that holds the open section. */
export const MENU_SECTION_PARAM = 'menu';

/** Value of the menu section parameter that opens the online section. */
export const ONLINE_MENU_SECTION = 'online';

/** Query parameter that opens the deck builder for a campaign opponent (its id). */
export const CAMPAIGN_DECK_PARAM = 'campaign';

/** Query parameter of a replay that tells where the viewer came from. */
export const REPLAY_FROM_PARAM = 'from';

/** Replay id of a replay passed in the navigation state instead of loaded from the server. */
export const LOCAL_REPLAY_ID = 'local';

/** Route patterns with parameters, used by the router and by the path builders in ROUTES. */
export const ROUTE_PATTERNS = {
  campaignMatch: '/campaign/:id',
  tournament: '/tournaments/:code',
  replay: '/replay/:id',
} as const;

/** Address of every page; pages with parameters have a builder. */
export const ROUTES = {
  menu: '/',
  onlineMenu: `/?${new URLSearchParams({ [MENU_SECTION_PARAM]: ONLINE_MENU_SECTION }).toString()}`,
  deckBuilder: '/deck-builder',
  campaignDeckBuilder: (opponentId: string) =>
    `/deck-builder?${new URLSearchParams({ [CAMPAIGN_DECK_PARAM]: opponentId }).toString()}`,
  game: '/game',
  campaign: '/campaign',
  campaignMatch: (opponentId: string) =>
    generatePath(ROUTE_PATTERNS.campaignMatch, { id: opponentId }),
  daily: '/daily',
  dailyMatch: '/daily/play',
  online: '/online',
  onlineMatch: '/online/game',
  spectate: '/online/watch',
  tournaments: '/tournaments',
  tournament: (code: string) => generatePath(ROUTE_PATTERNS.tournament, { code }),
  collection: '/collection',
  achievements: '/achievements',
  history: '/history',
  account: '/account',
  replay: (id: string) => generatePath(ROUTE_PATTERNS.replay, { id }),
  localReplay: (from?: 'history') =>
    generatePath(ROUTE_PATTERNS.replay, { id: LOCAL_REPLAY_ID }) +
    (from ? `?${new URLSearchParams({ [REPLAY_FROM_PARAM]: from }).toString()}` : ''),
} as const;
