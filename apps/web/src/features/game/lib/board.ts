import {
  defOf,
  type CardInstanceId,
  type CombatRow,
  type GameState,
  type PlayerId,
} from '@gwent/engine';
import type { WeatherKind } from '../interfaces/board';
import { WEATHER_ROW } from '../data/weather';

const isWeatherKind = (ability: string): ability is WeatherKind =>
  Object.hasOwn(WEATHER_ROW, ability);

/**
 * Finds the weather covering each row.
 *
 * @param state - Game state.
 * @returns The weather kind by row.
 */
export const weatherOverlays = (state: GameState): Partial<Record<CombatRow, WeatherKind>> => {
  const overlays: Partial<Record<CombatRow, WeatherKind>> = {};
  for (const id of state.weather) {
    for (const ability of defOf(state, id).abilities) {
      if (isWeatherKind(ability)) overlays[WEATHER_ROW[ability]] = ability;
    }
  }
  return overlays;
};

/**
 * Finds the player who must act now.
 *
 * @param state - Game state.
 * @returns The player, or null outside the playing phase.
 */
export const currentTurn = (state: GameState): PlayerId | null =>
  state.phase === 'playing' ? (state.pendingChoice?.player ?? state.currentPlayer) : null;

/**
 * Tells whether hovering a card shows it in the preview.
 *
 * @param readOnly - Whether the board is a replay or a spectated match.
 * @param turn - Player who must act now.
 * @param opponent - The human's opponent.
 * @returns False while the opponent plays, so hovering does not get in the way.
 */
export const showsHoveredCard = (
  readOnly: boolean,
  turn: PlayerId | null,
  opponent: PlayerId,
): boolean => readOnly || turn !== opponent;

/**
 * Picks the card shown in the preview.
 *
 * @param state - Game state.
 * @param hovered - Card under the mouse, ignored when hover previews are off.
 * @param selected - Card the human selected.
 * @param showHovered - Whether hovering a card previews it.
 * @returns The hovered card when it applies, otherwise the selected card.
 */
export const previewedCard = (
  state: GameState,
  hovered: CardInstanceId | null,
  selected: CardInstanceId | null,
  showHovered: boolean,
): CardInstanceId | null => (showHovered && hovered && state.cards[hovered] ? hovered : selected);
