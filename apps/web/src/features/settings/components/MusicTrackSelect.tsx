import { ChevronDown } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { MUSIC_TRACKS } from '../constants/music';
import { isMusicTrackId } from '../lib/music-queue';
import { useMusicStore } from '../store/music.store';
import { useSettingsStore } from '../store/settings.store';

const SHUFFLE_OPTION = 'shuffle';

export const MusicTrackSelect = () => {
  const { t: translate } = useTranslation();
  const musicTrack = useSettingsStore((store) => store.musicTrack);
  const chooseTrack = useMusicStore((store) => store.chooseTrack);
  const id = useId();

  return (
    <div className="settings-row">
      <label htmlFor={id}>{translate('settings.musicTrack')}</label>
      <span className="relative flex items-center">
        <select
          id={id}
          value={musicTrack ?? SHUFFLE_OPTION}
          onChange={(event) => {
            const chosen = event.target.value;
            chooseTrack(isMusicTrackId(chosen) ? chosen : null);
          }}
          className="field-select max-w-[14cqw]"
        >
          <option value={SHUFFLE_OPTION}>{translate('settings.shuffle')}</option>
          {MUSIC_TRACKS.map((track) => (
            <option key={track.id} value={track.id}>
              {track.title}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-[0.6cqw] size-[1cqw] text-tan"
        />
      </span>
    </div>
  );
};
