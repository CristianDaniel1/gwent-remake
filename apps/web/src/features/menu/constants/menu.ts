import type { Transition } from 'motion/react';

/** Search parameter of the main menu that holds the open section. */
export const MENU_SECTION_PARAM = 'menu';

/** Value of the section parameter that opens the online section. */
export const ONLINE_SECTION = 'online';

/** Transition between the sections of the menu. */
export const MENU_SECTION_TRANSITION: Transition = { duration: 0.2, ease: 'easeOut' };

/** Horizontal slide of a menu section as it enters or leaves, in pixels. */
export const MENU_SECTION_SLIDE_PX = 24;
