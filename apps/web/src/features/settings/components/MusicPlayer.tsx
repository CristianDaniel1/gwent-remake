import { useRef } from 'react';
import { useCurrentTrack } from '../hooks/useCurrentTrack';
import { useYouTubeMusic } from '../hooks/useYouTubeMusic';
import { useMusicStore } from '../store/music.store';
import { useSettingsStore } from '../store/settings.store';

export const MusicPlayer = () => {
  const host = useRef<HTMLDivElement>(null);
  const enabled = useSettingsStore((store) => store.music);
  const volume = useSettingsStore((store) => store.musicVolume);
  const track = useCurrentTrack();
  const next = useMusicStore((store) => store.next);
  useYouTubeMusic({ host, enabled, trackId: track.id, volume, onTrackEnd: next });

  return (
    <div
      ref={host}
      aria-hidden
      inert
      className="pointer-events-none fixed right-0 bottom-0 -z-10 size-[200px] overflow-hidden opacity-0"
    />
  );
};
