import type { MenuEntry } from '../interfaces/menu';

/** Pages opened from the main section of the menu, before the online section. */
export const MAIN_MENU_ENTRIES: readonly MenuEntry[] = [
  { label: 'menu.playVsBot', path: '/deck-builder' },
  { label: 'campaign.menu', path: '/campaign' },
  { label: 'daily.menu', path: '/daily' },
];

/** Pages of the online section of the menu: online matches and what needs an account. */
export const ONLINE_MENU_ENTRIES: readonly MenuEntry[] = [
  { label: 'menu.onlineMatch', path: '/online' },
  { label: 'tournaments.menu', path: '/tournaments' },
  { label: 'collection.menu', path: '/collection' },
  { label: 'achievements.menu', path: '/achievements' },
  { label: 'history.menu', path: '/history' },
  { label: 'account.menu', path: '/account' },
];
