import type { KeyboardCommand } from '../interfaces/keyboard';

/** Match command of each key. */
export const KEY_COMMANDS: Record<string, KeyboardCommand> = {
  ArrowLeft: 'previous',
  a: 'previous',
  ArrowRight: 'next',
  d: 'next',
  ArrowUp: 'up',
  w: 'up',
  ArrowDown: 'down',
  s: 'down',
  Enter: 'confirm',
  ' ': 'confirm',
  Escape: 'cancel',
  q: 'cancel',
  Backspace: 'cancel',
  v: 'details',
  z: 'details',
  l: 'leader',
  e: 'leader',
};

/** Keys that pass the round when held. */
export const PASS_KEYS = new Set(['p', 'f']);

/** Keys that toggle the shortcut legend. */
export const HELP_KEYS = new Set(['h', '?']);
