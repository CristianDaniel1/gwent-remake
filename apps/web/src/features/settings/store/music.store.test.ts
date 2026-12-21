import { afterEach, describe, expect, it } from 'vitest';
import { MUSIC_TRACKS } from '../constants/music';
import type { MusicTrack } from '../interfaces/music';
import { useMusicStore } from './music.store';
import { useSettingsStore } from './settings.store';

const [first, second] = MUSIC_TRACKS as readonly [MusicTrack, MusicTrack];

afterEach(() => useSettingsStore.getState().update({ musicTrack: null }));

describe('music store', () => {
  it('keeps the chosen track in step with the one playing when skipping', () => {
    useMusicStore.getState().chooseTrack(first.id);
    useMusicStore.getState().next();
    expect(useSettingsStore.getState().musicTrack).toBe(second.id);
  });

  it('shuffles without changing the chosen track while none is chosen', () => {
    const { shuffleTrackId } = useMusicStore.getState();
    useMusicStore.getState().next();
    expect(useMusicStore.getState().shuffleTrackId).not.toBe(shuffleTrackId);
    expect(useSettingsStore.getState().musicTrack).toBeNull();
  });

  it('keeps the current track playing when switching to shuffle', () => {
    useMusicStore.getState().chooseTrack(second.id);
    useMusicStore.getState().chooseTrack(null);
    expect(useMusicStore.getState().shuffleTrackId).toBe(second.id);
  });
});
