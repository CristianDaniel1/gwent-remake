import type { CardInstanceId, GameAction } from '@gwent/engine';
import { useEffect, useEffectEvent, useRef } from 'react';
import { sfx } from '@/shared/audio/audio-manager';
import { isDialogOpen } from '@/shared/lib/dialog';
import { PASS_HOLD_MS } from '../constants/timings';
import type { BoardMatch } from '../interfaces/match';
import { useUiStore } from '../store/ui.store';
import { KEY_COMMANDS, HELP_KEYS, PASS_KEYS } from '../data/keyboard';
import type { KeyboardCommand } from '../interfaces/keyboard';

export interface KeyboardControlsInput {
  match: BoardMatch;
  enabled: boolean;
  options: readonly GameAction[];
  playable: ReadonlySet<CardInstanceId>;
  canPass: boolean;
  canUseLeader: boolean;
  act: (action: GameAction | undefined) => void;
  pass: () => void;
  handTitle: string;
}

const ui = () => useUiStore.getState();

const normalizeKey = (event: KeyboardEvent) =>
  event.key.length === 1 ? event.key.toLowerCase() : event.key;

const isTyping = (event: KeyboardEvent) =>
  event.target instanceof Element && !!event.target.closest('input, select, textarea');

const focusedHandCard = (hand: readonly CardInstanceId[]) => {
  const { focusIndex } = ui();
  return focusIndex === null ? undefined : hand[focusIndex];
};

const moveHandFocus = (hand: readonly CardInstanceId[], step: number) => {
  if (!hand.length) return;
  const { focusIndex, setFocusIndex, hover } = ui();
  const from = focusIndex ?? (step > 0 ? -1 : hand.length);
  const next = Math.min(hand.length - 1, Math.max(0, from + step));
  setFocusIndex(next);
  hover(hand[next] ?? null);
  sfx.play('ui_card');
};

const moveTarget = (count: number, step: number) => {
  if (count === 0) return;
  const { targetIndex, setTargetIndex } = ui();
  setTargetIndex((targetIndex + step + count) % count);
};

const runCommand = (command: KeyboardCommand, input: KeyboardControlsInput) => {
  const { match, options, playable, canUseLeader, act, handTitle } = input;
  const hand = match.state.players[match.human].hand;
  const state = ui();

  switch (command) {
    case 'previous':
    case 'next': {
      const step = command === 'next' ? 1 : -1;
      if (state.selected) moveTarget(options.length, step);
      else moveHandFocus(hand, step);
      break;
    }
    case 'up':
    case 'down':
      if (state.selected) moveTarget(options.length, command === 'down' ? 1 : -1);
      break;
    case 'confirm': {
      if (state.selected) {
        act(options[state.targetIndex % Math.max(1, options.length)]);
        state.setFocusIndex(null);
        break;
      }
      const focused = focusedHandCard(hand);
      if (focused && playable.has(focused)) {
        state.toggleSelected(focused);
        sfx.play('open');
      }
      break;
    }
    case 'cancel':
      state.clearSelected();
      break;
    case 'details': {
      const startId = state.selected ?? focusedHandCard(hand) ?? state.hovered ?? hand[0];
      if (!startId) break;
      sfx.play('open');
      state.view({ title: handTitle, cardIds: hand.includes(startId) ? hand : [startId], startId });
      break;
    }
    case 'leader':
      if (canUseLeader) state.toggleSelected(match.state.players[match.human].leader);
      break;
  }
};

/**
 * Handles the match keyboard shortcuts.
 *
 * @param input - Match, plays and actions the shortcuts use.
 */
export const useKeyboardControls = (input: KeyboardControlsInput) => {
  const passTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const stopPassHold = useEffectEvent(() => {
    clearTimeout(passTimer.current);
    passTimer.current = undefined;
    if (ui().passHolding) ui().setPassHolding(false);
  });

  const finishPassHold = useEffectEvent(() => {
    stopPassHold();
    input.pass();
  });

  const startPassHold = useEffectEvent(() => {
    if (passTimer.current || !input.canPass || ui().selected) return;
    ui().setPassHolding(true);
    passTimer.current = setTimeout(() => finishPassHold(), PASS_HOLD_MS);
  });

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
    if (!input.enabled || hasModifier || isTyping(event)) return;
    const key = normalizeKey(event);

    if (HELP_KEYS.has(key)) {
      event.preventDefault();
      ui().setHelpOpen(!ui().helpOpen);
      return;
    }
    if (isDialogOpen()) return;

    if (PASS_KEYS.has(key)) {
      event.preventDefault();
      if (!event.repeat) startPassHold();
      return;
    }
    const command = KEY_COMMANDS[key];
    if (!command) return;
    event.preventDefault();
    runCommand(command, input);
  });

  const onKeyUp = useEffectEvent((event: KeyboardEvent) => {
    if (PASS_KEYS.has(normalizeKey(event))) stopPassHold();
  });

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      stopPassHold();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);
};
