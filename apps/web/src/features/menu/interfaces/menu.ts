import type { ParseKeys } from 'i18next';

/** Section of the main menu on screen. */
export type MenuSection = 'main' | 'online';

/** A menu option that opens a page. */
export interface MenuEntry {
  label: ParseKeys;
  path: string;
}
