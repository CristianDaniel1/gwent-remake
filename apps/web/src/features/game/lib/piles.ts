import type { PlayerId, Zone } from '@gwent/engine';
import type { BoardAreas, Rect } from '../interfaces/layout';

const screenSide = (player: PlayerId, human: PlayerId) => (player === human ? 'bottom' : 'top');

/**
 * Finds where a pile is drawn on the board.
 *
 * @param areas - Areas of the current board layout.
 * @param zone - Pile zone.
 * @param human - Human player.
 * @returns The pile rectangle, or null when it is not drawn.
 */
export const pileRect = (areas: BoardAreas, zone: Zone, human: PlayerId): Rect | null => {
  if (zone.kind === 'deck') return areas.deck[screenSide(zone.player, human)];
  if (zone.kind === 'grave') return areas.grave[screenSide(zone.player, human)];
  if (zone.kind === 'hand' && zone.player !== human) return areas.opponentHand;
  return null;
};
