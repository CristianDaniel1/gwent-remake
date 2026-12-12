import { useEffect, useEffectEvent } from 'react';
import type { LocalMatch } from '../interfaces/match';
import { useGameStore } from '../store/game.store';
import { useUiStore } from '../store/ui.store';
import { useBotTurn } from './useBotTurn';
import { useGameSounds } from './useGameSounds';

interface LocalMatchOptions {
  /** Starts a match in the game store; called when the page opens and when restartKey changes. */
  start: () => void;
  /** A new value starts a new match (e.g. the seed in the address). */
  restartKey?: unknown;
}

/**
 * Runs a match against the computer for as long as the page is open: starts it, plays the bot's
 * turns and the match sounds, and clears the match when the page closes. The start runs with the
 * values of the moment it is called, so a change in them (such as the account) never restarts a
 * match in progress.
 *
 * @param options - How to start the match and what restarts it.
 * @returns The match on the board (null until it starts) and a function that starts another one,
 * with the same start or a different one.
 */
export const useLocalMatch = ({ start, restartKey }: LocalMatchOptions) => {
  const match = useGameStore((store) => store.match);
  const leave = useGameStore((store) => store.leave);
  const resetUi = useUiStore((store) => store.reset);
  useBotTurn();
  useGameSounds();

  const restart = (startNext: () => void = start) => {
    resetUi();
    startNext();
  };
  const startOnOpen = useEffectEvent(() => restart());

  useEffect(() => {
    startOnOpen();
    return () => {
      leave();
      resetUi();
    };
  }, [restartKey, leave, resetUi]);

  const localMatch: LocalMatch | null = match?.mode === 'local' ? match : null;
  return { match: localMatch, restart };
};
