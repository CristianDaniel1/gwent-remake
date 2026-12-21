import { MUSIC_TRACKS } from '../constants/music';
import type { MusicTrack } from '../interfaces/music';
import { useMusicStore } from '../store/music.store';
import { useSettingsStore } from '../store/settings.store';

/**
 * Reads the track the music is on: the chosen one, or the shuffled one when none is chosen.
 *
 * @returns The current track.
 */
export const useCurrentTrack = (): MusicTrack => {
  const musicTrack = useSettingsStore((store) => store.musicTrack);
  const shuffleTrackId = useMusicStore((store) => store.shuffleTrackId);
  const currentId = musicTrack ?? shuffleTrackId;
  return MUSIC_TRACKS.find((track) => track.id === currentId) ?? MUSIC_TRACKS[0];
};
