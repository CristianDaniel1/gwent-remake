import { defOf, getLegalActions, type GameAction, type GameState } from '@gwent/engine';
import { useEffect } from 'react';
import { assets } from '@/shared/lib/assets';
import { prefersReducedMotion } from '@/shared/lib/motion';
import { decodeImage } from '@/shared/lib/preload-images';
import { reportError } from '@/shared/lib/report-error';
import { thinkBotMove } from '../bot/think';
import { BOT_DELAY_MS, HARD_DELAY_MS } from '../constants/bot';
import { SPOTLIGHT_DECODE_MS } from '../constants/timings';
import type { LocalMatch } from '../interfaces/match';
import { useGameStore } from '../store/game.store';
import { selectNoticesPending } from '../store/selectors';

const revealedCard = (state: GameState, action: GameAction) => {
  if (action.type === 'PLAY_CARD') return action.cardId;
  if (action.type === 'ACTIVATE_LEADER') return state.players[action.player].leader;
  return null;
};

const prepareReveal = async (state: GameState, action: GameAction) => {
  const cardId = revealedCard(state, action);
  if (!cardId || prefersReducedMotion()) return;
  await decodeImage(assets.cardLg(defOf(state, cardId).image), SPOTLIGHT_DECODE_MS);
};

const chooseBotAction = async (match: LocalMatch): Promise<GameAction | null> => {
  const { state, opponent, difficulty, botRandom, origin } = match;
  try {
    const personality = origin.kind === 'setup' ? origin.setup.personality : undefined;
    return await thinkBotMove(difficulty, state, opponent, botRandom, personality);
  } catch (error) {
    reportError('bot turn: think', error);
    return getLegalActions(state, opponent)[0] ?? null;
  }
};

const playBotTurn = async (
  match: LocalMatch,
  isCancelled: () => boolean,
  dispatch: (action: GameAction) => boolean,
) => {
  try {
    const action = await chooseBotAction(match);
    if (!action || isCancelled()) return;
    await prepareReveal(match.state, action);
    if (!isCancelled()) dispatch(action);
  } catch (error) {
    reportError('bot turn', error);
  }
};

/** Plays the computer's turn after a short delay whenever it has to act. */
export const useBotTurn = () => {
  const match = useGameStore((store) => store.match);
  const busy = useGameStore(selectNoticesPending);
  const dispatch = useGameStore((store) => store.dispatch);

  useEffect(() => {
    if (match?.mode !== 'local' || busy || match.state.phase === 'gameOver') return;
    let cancelled = false;
    const delay = match.difficulty === 'hard' ? HARD_DELAY_MS : BOT_DELAY_MS;
    const timer = setTimeout(() => void playBotTurn(match, () => cancelled, dispatch), delay);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [match, busy, dispatch]);
};
