import { MUSIC_TRACKS } from '../constants/music';

/**
 * Tells whether an id names one of the soundtrack tracks.
 *
 * @param value - Value to check.
 * @returns Whether it is a track id.
 */
export const isMusicTrackId = (value: unknown): value is string =>
  MUSIC_TRACKS.some((track) => track.id === value);

/**
 * Picks the track after the current one in the soundtrack order, back to the first at the end.
 *
 * @param currentId - Track playing now.
 * @returns Id of the following track.
 */
export const pickFollowingTrack = (currentId: string): string => {
  const index = MUSIC_TRACKS.findIndex((track) => track.id === currentId);
  const following = MUSIC_TRACKS[(index + 1) % MUSIC_TRACKS.length] ?? MUSIC_TRACKS[0];
  return following.id;
};

/**
 * Picks a random track other than the current one.
 *
 * @param currentId - Track playing now, if any.
 * @param random - Source of random numbers in [0, 1).
 * @returns Id of the random track.
 */
export const pickRandomTrack = (currentId?: string, random: () => number = Math.random): string => {
  const others = MUSIC_TRACKS.filter((track) => track.id !== currentId);
  const picked = others[Math.floor(random() * others.length)] ?? MUSIC_TRACKS[0];
  return picked.id;
};
