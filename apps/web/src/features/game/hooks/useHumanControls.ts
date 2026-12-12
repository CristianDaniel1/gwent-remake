import {
  defOf,
  getLegalActions,
  type CardInstanceId,
  type CombatRow,
  type GameAction,
} from '@gwent/engine';
import type { BoardMatch } from '../interfaces/match';
import { useGameStore } from '../store/game.store';
import { useUiStore } from '../store/ui.store';
import type { PrimaryAction } from '../interfaces/controls';
import { optionsFor, playsOf, targetsOf } from '../lib/targets';

/**
 * Derives what the human can play now and the actions to play it.
 *
 * @param match - Match on the board.
 * @returns Playable cards, targets and play actions.
 */
export const useHumanControls = (match: BoardMatch) => {
  const { state, human } = match;
  const dispatch = useGameStore((store) => store.dispatch);
  const selected = useUiStore((store) => store.selected);
  const targetIndex = useUiStore((store) => store.targetIndex);
  const clearSelected = useUiStore((store) => store.clearSelected);
  const locked =
    (match.mode === 'online' && match.awaiting) ||
    match.mode === 'replay' ||
    match.mode === 'spectate';
  const legal = locked ? [] : getLegalActions(state, human);

  const canPass = legal.some((action) => action.type === 'PASS');
  const canUseLeader = legal.some((action) => action.type === 'ACTIVATE_LEADER');
  const playable: ReadonlySet<CardInstanceId> = new Set(
    legal.flatMap((action) => (action.type === 'PLAY_CARD' ? [action.cardId] : [])),
  );
  const options =
    selected && state.cards[selected] ? optionsFor(state, human, selected, legal) : [];
  const targets = targetsOf(options);
  const focusedKey = options.length ? (options[targetIndex % options.length]?.key ?? null) : null;
  const weatherTarget = !!targets.free && !!selected && defOf(state, selected).type === 'weather';

  const act = (action: GameAction | null | undefined) => {
    if (!action) return;
    clearSelected();
    dispatch(action);
  };
  const playOnRow = (row: CombatRow) => {
    if (selected) act(playsOf(legal, selected).find((play) => play.row === row && !play.targetId));
  };
  const playOnCard = (targetId: CardInstanceId) => {
    if (selected) act(playsOf(legal, selected).find((play) => play.targetId === targetId));
  };
  const pass = () => act({ type: 'PASS', player: human });
  const activateLeader = () => act({ type: 'ACTIVATE_LEADER', player: human });

  const primaryAction = (): PrimaryAction | null => {
    if (selected === state.players[human].leader)
      return canUseLeader ? { kind: 'useLeader', run: activateLeader } : null;
    if (targets.free) return { kind: 'play', run: () => act(targets.free) };
    return null;
  };

  return {
    options,
    targets,
    playable,
    focusedKey,
    weatherTarget,
    primaryAction: primaryAction(),
    canPass,
    canUseLeader,
    act,
    playOnRow,
    playOnCard,
    pass,
  };
};
