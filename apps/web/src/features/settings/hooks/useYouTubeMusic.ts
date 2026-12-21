import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import { MUSIC_TRACKS, YOUTUBE_STATE } from '../constants/music';
import type { YouTubePlayer } from '../interfaces/music';
import { createYouTubePlayer, listenFirstInteraction } from '../lib/youtube-player';

interface YouTubeMusicOptions {
  /** Element the hidden player is mounted in. */
  host: RefObject<HTMLElement | null>;
  enabled: boolean;
  trackId: string;
  /** Volume from 0 to 1. */
  volume: number;
  /** Called when the track ends or cannot be played, to move to the next one. */
  onTrackEnd: () => void;
}

/**
 * Plays the soundtrack in a hidden YouTube player, loaded the first time the music is enabled.
 *
 * @param options - Where to mount the player and what it should play.
 */
export const useYouTubeMusic = ({
  host,
  enabled,
  trackId,
  volume,
  onTrackEnd,
}: YouTubeMusicOptions) => {
  const [player, setPlayer] = useState<YouTubePlayer | null>(null);
  const [hasStarted, setHasStarted] = useState(enabled);
  const loadedTrackId = useRef<string | null>(null);
  const failedTracks = useRef(0);
  if (enabled && !hasStarted) setHasStarted(true);

  const handleStateChange = useEffectEvent((state: number) => {
    if (state === YOUTUBE_STATE.playing) failedTracks.current = 0;
    if (state === YOUTUBE_STATE.ended) onTrackEnd();
  });

  const skipBrokenTrack = useEffectEvent(() => {
    failedTracks.current += 1;
    if (failedTracks.current < MUSIC_TRACKS.length) onTrackEnd();
  });

  const resumeBlocked = useEffectEvent((target: YouTubePlayer) => {
    const isPlaying = target.getPlayerState() === YOUTUBE_STATE.playing;
    if (enabled && !isPlaying) target.playVideo();
  });

  useEffect(() => {
    const container = host.current;
    if (!hasStarted || !container) return;
    const lifetime = new AbortController();
    const mount = document.createElement('div');
    container.append(mount);

    const creation = createYouTubePlayer({
      mount,
      signal: lifetime.signal,
      events: {
        onReady: ({ target }) => setPlayer(target),
        onStateChange: ({ data }) => handleStateChange(data),
        onError: () => skipBrokenTrack(),
        onAutoplayBlocked: ({ target }) =>
          listenFirstInteraction(() => resumeBlocked(target), lifetime.signal),
      },
    });

    return () => {
      lifetime.abort();
      void creation.then((created) => created?.destroy());
      container.replaceChildren();
      loadedTrackId.current = null;
      setPlayer(null);
    };
  }, [host, hasStarted]);

  useEffect(() => {
    if (!player) return;
    player.setVolume(Math.round(volume * 100));
    if (loadedTrackId.current !== trackId) {
      loadedTrackId.current = trackId;
      if (enabled) player.loadVideoById(trackId);
      else player.cueVideoById(trackId);
      return;
    }
    if (!enabled) player.pauseVideo();
    else if (player.getPlayerState() !== YOUTUBE_STATE.playing) player.playVideo();
  }, [player, enabled, trackId, volume]);
};
