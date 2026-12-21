import { SkipForward } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import { IconButton } from '@/shared/ui/IconButton';
import { useCurrentTrack } from '../hooks/useCurrentTrack';
import { useMusicStore } from '../store/music.store';
import { useSettingsStore } from '../store/settings.store';
import { MusicToggle } from './MusicToggle';
import { VolumeRange } from './VolumeRange';

interface MusicControlsProps {
  className?: string;
}

export const MusicControls = ({ className }: MusicControlsProps) => {
  const { t: translate } = useTranslation();
  const { enabled, volume, update } = useSettingsStore(
    useShallow((store) => ({
      enabled: store.music,
      volume: store.musicVolume,
      update: store.update,
    })),
  );
  const next = useMusicStore((store) => store.next);
  const track = useCurrentTrack();

  return (
    <div className={className}>
      <div className="music-controls">
        <MusicToggle className="icon-button icon-button-md" iconClassName="size-[55%]" />
        <AnimatePresence initial={false}>
          {enabled && (
            <m.div
              key="playing"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="flex items-center gap-[0.6cqw] overflow-hidden"
            >
              <p aria-live="polite" className="music-controls-track">
                <span className="sr-only">{translate('settings.nowPlaying')}</span>
                {track.title}
              </p>
              <VolumeRange
                label={translate('settings.musicVolume')}
                value={volume}
                onChange={(musicVolume) => update({ musicVolume })}
                className="w-[6cqw]"
              />
              <IconButton
                icon={SkipForward}
                label={translate('settings.nextTrack')}
                onClick={next}
              />
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
