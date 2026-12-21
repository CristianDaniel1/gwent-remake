import { describe, expect, it } from 'vitest';
import { MUSIC_TRACKS } from '../constants/music';
import type { MusicTrack } from '../interfaces/music';
import { isMusicTrackId, pickFollowingTrack, pickRandomTrack } from './music-queue';

const [first, second] = MUSIC_TRACKS as readonly [MusicTrack, MusicTrack];
const last = MUSIC_TRACKS[MUSIC_TRACKS.length - 1] as MusicTrack;

describe('music queue', () => {
  it('follows the soundtrack order and wraps around at the end', () => {
    expect(pickFollowingTrack(first.id)).toBe(second.id);
    expect(pickFollowingTrack(last.id)).toBe(first.id);
  });

  it('shuffles to a different track', () => {
    for (const roll of [0, 0.5, 0.999]) {
      const picked = pickRandomTrack(first.id, () => roll);
      expect(isMusicTrackId(picked)).toBe(true);
      expect(picked).not.toBe(first.id);
    }
  });

  it('recognizes only the soundtrack ids', () => {
    expect(isMusicTrackId(first.id)).toBe(true);
    expect(isMusicTrackId('UE9fPWy1_o4')).toBe(false);
    expect(isMusicTrackId(7)).toBe(false);
  });
});
