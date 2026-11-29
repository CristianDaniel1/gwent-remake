import {
  BookOpen,
  CalendarDays,
  History,
  Layers,
  Medal,
  ScrollText,
  Trophy,
  type LucideIcon,
} from 'lucide-react';

/** What an account keeps on the server, with the icon shown next to each item. */
export const ACCOUNT_BENEFITS = [
  { key: 'decks', icon: Layers },
  { key: 'history', icon: ScrollText },
  { key: 'collection', icon: BookOpen },
  { key: 'achievements', icon: Medal },
  { key: 'daily', icon: CalendarDays },
  { key: 'tournaments', icon: Trophy },
] as const satisfies readonly { key: string; icon: LucideIcon }[];

/** Pages of the signed-in account linked from the account page. */
export const ACCOUNT_SHORTCUTS = [
  { path: '/collection', label: 'collection.menu', icon: BookOpen },
  { path: '/achievements', label: 'achievements.menu', icon: Medal },
  { path: '/history', label: 'history.menu', icon: History },
] as const;
