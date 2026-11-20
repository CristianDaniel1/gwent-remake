import type { TFunction } from 'i18next';
import { mutatorText } from '@/shared/i18n/mutator-text';
import type { RoomView } from '@gwent/shared';
import type { OnlinePhase } from '../interfaces/online';

/**
 * Finds the lobby phase that matches a room.
 *
 * @param room - Room view.
 * @returns The lobby phase.
 */
export const phaseOf = (room: RoomView): OnlinePhase => {
  if (!room.you) return 'watching';
  return room.status === 'waiting' ? 'waiting' : 'playing';
};

/**
 * Lists the names of the match rules of a room.
 *
 * @param translate - Translation function.
 * @param mutators - Rule ids.
 * @returns The translated names, separated by commas.
 */
export const mutatorNames = (translate: TFunction, mutators: readonly string[]): string =>
  mutators.map((id) => mutatorText(translate, id).name).join(', ');
