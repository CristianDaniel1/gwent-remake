import type { Settings } from '../interfaces/settings';

/** Settings used when nothing is saved. */
export const DEFAULT_SETTINGS: Settings = {
  language: null,
  notifications: true,
  sound: true,
  soundVolume: 0.5,
  music: false,
  musicTrack: null,
  musicVolume: 0.5,
  botDifficulty: 'normal',
  mutators: [],
  cardMode: 'free',
};
