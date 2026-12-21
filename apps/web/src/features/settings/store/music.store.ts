import { create } from 'zustand';
import type { MusicState } from '../interfaces/music';
import { pickFollowingTrack, pickRandomTrack } from '../lib/music-queue';
import { useSettingsStore } from './settings.store';

/** Store of the music playback: the shuffled track and the actions that change the track. */
export const useMusicStore = create<MusicState>()((set) => ({
  shuffleTrackId: pickRandomTrack(),
  next: () => {
    const { musicTrack, update } = useSettingsStore.getState();
    if (musicTrack) {
      update({ musicTrack: pickFollowingTrack(musicTrack) });
      return;
    }
    set(({ shuffleTrackId }) => ({ shuffleTrackId: pickRandomTrack(shuffleTrackId) }));
  },
  chooseTrack: (trackId) => {
    const { musicTrack, update } = useSettingsStore.getState();
    if (!trackId && musicTrack) set({ shuffleTrackId: musicTrack });
    update({ musicTrack: trackId });
  },
}));
