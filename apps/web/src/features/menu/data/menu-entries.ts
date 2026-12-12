import { ROUTES } from '@/shared/constants/routes';
import type { MenuEntry } from '../interfaces/menu';

/** Pages opened from the main section of the menu, before the online section. */
export const MAIN_MENU_ENTRIES: readonly MenuEntry[] = [
  { label: 'menu.playVsBot', path: ROUTES.deckBuilder },
  { label: 'campaign.menu', path: ROUTES.campaign },
  { label: 'daily.menu', path: ROUTES.daily },
];

/** Pages of the online section of the menu: online matches and what needs an account. */
export const ONLINE_MENU_ENTRIES: readonly MenuEntry[] = [
  { label: 'menu.onlineMatch', path: ROUTES.online },
  { label: 'tournaments.menu', path: ROUTES.tournaments },
  { label: 'collection.menu', path: ROUTES.collection },
  { label: 'achievements.menu', path: ROUTES.achievements },
  { label: 'history.menu', path: ROUTES.history },
  { label: 'account.menu', path: ROUTES.account },
];
