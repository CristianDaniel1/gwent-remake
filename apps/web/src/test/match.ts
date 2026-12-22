import {
  applyAction,
  chooseAiAction,
  createGame,
  PLAYER_IDS,
  randomFrom,
  type DeckList,
  type GameAction,
  type PlayerId,
} from '@gwent/engine';

interface BotMatchOptions {
  seed: number;
  decks: Record<PlayerId, DeckList>;
  mutators?: readonly string[];
  botSeed?: number;
}

/**
 * Plays a whole match with the bot on both sides.
 *
 * @param options - Seed, decks and rules of the match, and the seed of the bot's choices.
 * @returns The final state and every action, in order.
 */
export const playBotMatch = ({ seed, decks, mutators = [], botSeed = seed }: BotMatchOptions) => {
  let { state } = createGame({ seed, decks, mutators });
  const random = randomFrom({ state: botSeed });
  const actions: GameAction[] = [];
  while (state.phase !== 'gameOver') {
    const choices = PLAYER_IDS.map((player) => chooseAiAction(state, player, random));
    const action = choices.find(Boolean);
    if (!action) throw new Error('Nobody can act');
    const result = applyAction(state, action);
    if (!result.ok) throw new Error(result.error.code);
    state = result.state;
    actions.push(action);
  }
  return { state, actions };
};
