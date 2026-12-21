import { Music } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { useCurrentTrack } from '../hooks/useCurrentTrack';
import { useSettingsStore } from '../store/settings.store';

interface MusicToggleProps {
  className?: string;
  iconClassName?: string;
  style?: CSSProperties;
}

export const MusicToggle = ({ className, iconClassName, style }: MusicToggleProps) => {
  const { t: translate } = useTranslation();
  const enabled = useSettingsStore((store) => store.music);
  const update = useSettingsStore((store) => store.update);
  const track = useCurrentTrack();
  const label = enabled ? translate('settings.musicOff') : translate('settings.musicOn');
  const title = enabled ? `${label} · ${track.title}` : label;

  return (
    <button
      type="button"
      aria-label={label}
      title={title}
      onClick={() => update({ music: !enabled })}
      style={style}
      className={className}
    >
      <span className={cn('relative flex items-center justify-center', iconClassName)}>
        <Music aria-hidden className="size-full" />
        {!enabled && (
          <span
            aria-hidden
            className="absolute top-1/2 left-[-10%] h-[9%] w-[120%] -rotate-45 rounded-full bg-current shadow-[0_0_0_1px_rgba(0,0,0,0.6)]"
          />
        )}
      </span>
    </button>
  );
};
