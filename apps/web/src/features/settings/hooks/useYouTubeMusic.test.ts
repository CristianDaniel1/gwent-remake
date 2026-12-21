import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { YOUTUBE_STATE } from '../constants/music';
import type { YouTubePlayer, YouTubePlayerOptions } from '../interfaces/music';
import { useYouTubeMusic } from './useYouTubeMusic';

interface FakePlayer extends YouTubePlayer {
  options: YouTubePlayerOptions;
  state: number;
}

interface MusicProps {
  enabled: boolean;
  trackId: string;
  volume: number;
}

let players: FakePlayer[] = [];

const createFakePlayer = (options: YouTubePlayerOptions): FakePlayer => {
  const player: FakePlayer = {
    options,
    state: -1,
    loadVideoById: vi.fn(),
    cueVideoById: vi.fn(),
    playVideo: vi.fn(() => {
      player.state = YOUTUBE_STATE.playing;
    }),
    pauseVideo: vi.fn(),
    setVolume: vi.fn(),
    getPlayerState: () => player.state,
    destroy: vi.fn(),
  };
  return player;
};

const host = { current: document.createElement('div') };

const renderMusic = (initialProps: MusicProps) => {
  const onTrackEnd = vi.fn();
  const view = renderHook((props: MusicProps) => useYouTubeMusic({ host, onTrackEnd, ...props }), {
    initialProps,
  });
  return { ...view, onTrackEnd };
};

const readyPlayer = async () => {
  await waitFor(() => expect(players).toHaveLength(1));
  const [player] = players as [FakePlayer];
  act(() => player.options.events.onReady({ data: 0, target: player }));
  return player;
};

beforeEach(() => {
  players = [];
  vi.stubGlobal('YT', {
    Player: function Player(_element: HTMLElement, options: YouTubePlayerOptions) {
      const player = createFakePlayer(options);
      players.push(player);
      return player;
    },
  });
});

afterEach(() => vi.unstubAllGlobals());

describe('useYouTubeMusic', () => {
  it('does not load YouTube while the music is off', async () => {
    renderMusic({ enabled: false, trackId: 'a', volume: 0.5 });
    await Promise.resolve();
    expect(players).toHaveLength(0);
  });

  it('plays the track at the volume once the music is turned on', async () => {
    const { rerender } = renderMusic({ enabled: false, trackId: 'a', volume: 0.5 });
    rerender({ enabled: true, trackId: 'a', volume: 0.5 });
    const player = await readyPlayer();
    expect(player.loadVideoById).toHaveBeenCalledWith('a');
    expect(player.setVolume).toHaveBeenCalledWith(50);
  });

  it('pauses and resumes the same player instead of reloading it', async () => {
    const { rerender } = renderMusic({ enabled: true, trackId: 'a', volume: 0.5 });
    const player = await readyPlayer();
    rerender({ enabled: false, trackId: 'a', volume: 0.5 });
    expect(player.pauseVideo).toHaveBeenCalled();
    rerender({ enabled: true, trackId: 'a', volume: 0.5 });
    expect(player.playVideo).toHaveBeenCalledOnce();
    expect(player.loadVideoById).toHaveBeenCalledOnce();
    expect(players).toHaveLength(1);
  });

  it('changes the volume without restarting the track', async () => {
    const { rerender } = renderMusic({ enabled: true, trackId: 'a', volume: 0.5 });
    const player = await readyPlayer();
    player.state = YOUTUBE_STATE.playing;
    rerender({ enabled: true, trackId: 'a', volume: 0.2 });
    expect(player.setVolume).toHaveBeenLastCalledWith(20);
    expect(player.loadVideoById).toHaveBeenCalledOnce();
    expect(player.playVideo).not.toHaveBeenCalled();
  });

  it('switches to a new track, playing it only when the music is on', async () => {
    const { rerender } = renderMusic({ enabled: true, trackId: 'a', volume: 0.5 });
    const player = await readyPlayer();
    rerender({ enabled: true, trackId: 'b', volume: 0.5 });
    expect(player.loadVideoById).toHaveBeenLastCalledWith('b');
    rerender({ enabled: false, trackId: 'c', volume: 0.5 });
    expect(player.cueVideoById).toHaveBeenCalledWith('c');
  });

  it('moves on when a track ends or cannot be played', async () => {
    const { onTrackEnd } = renderMusic({ enabled: true, trackId: 'a', volume: 0.5 });
    const player = await readyPlayer();
    const { events } = player.options;
    act(() => events.onStateChange({ data: YOUTUBE_STATE.ended, target: player }));
    act(() => events.onError({ data: 150, target: player }));
    expect(onTrackEnd).toHaveBeenCalledTimes(2);
  });

  it('starts the music on the first interaction when the browser blocked autoplay', async () => {
    renderMusic({ enabled: true, trackId: 'a', volume: 0.5 });
    const player = await readyPlayer();
    act(() => player.options.events.onAutoplayBlocked({ data: 0, target: player }));
    window.dispatchEvent(new Event('pointerdown'));
    window.dispatchEvent(new Event('keydown'));
    expect(player.playVideo).toHaveBeenCalledOnce();
  });

  it('removes the player when unmounted', async () => {
    const { unmount } = renderMusic({ enabled: true, trackId: 'a', volume: 0.5 });
    const player = await readyPlayer();
    unmount();
    await waitFor(() => expect(player.destroy).toHaveBeenCalled());
  });
});
