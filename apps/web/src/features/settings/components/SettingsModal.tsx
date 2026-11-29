import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import { cn } from '@/shared/lib/cn';
import { Modal } from '@/shared/ui/Modal';
import { Toggle } from '@/shared/ui/Toggle';
import { useSettingsStore } from '../store/settings.store';
import { LanguageSelect } from './LanguageSelect';
import { SettingsSection } from './SettingsSection';

interface SettingsModalProps {
  onClose: () => void;
}

export const SettingsModal = ({ onClose }: SettingsModalProps) => {
  const { t: translate } = useTranslation();
  const volumeId = useId();
  const { notifications, sound, soundVolume, music, update } = useSettingsStore(
    useShallow((store) => ({
      notifications: store.notifications,
      sound: store.sound,
      soundVolume: store.soundVolume,
      music: store.music,
      update: store.update,
    })),
  );

  return (
    <Modal title={translate('settings.title')} onClose={onClose}>
      <div className="flex w-[30cqw] flex-col gap-[1.8cqw]">
        <SettingsSection title={translate('settings.general')}>
          <LanguageSelect />
          <Toggle checked={notifications} onChange={(value) => update({ notifications: value })}>
            {translate('settings.notifications')}
          </Toggle>
        </SettingsSection>
        <SettingsSection title={translate('settings.audio')}>
          <Toggle checked={sound} onChange={(value) => update({ sound: value })}>
            {translate('settings.sound')}
          </Toggle>
          <label
            htmlFor={volumeId}
            className={cn('settings-row transition-opacity', !sound && 'opacity-45')}
          >
            {translate('settings.soundVolume')}
            <input
              id={volumeId}
              type="range"
              min={0}
              max={1}
              step={0.05}
              disabled={!sound}
              value={soundVolume}
              onChange={(event) => update({ soundVolume: Number(event.target.value) })}
              className="w-[12cqw] cursor-pointer accent-gold disabled:cursor-not-allowed"
            />
          </label>
          <div className="flex flex-col gap-[0.3cqw]">
            <Toggle checked={music} onChange={(value) => update({ music: value })}>
              {translate('settings.music')}
            </Toggle>
            <p className="text-small text-tan">{translate('settings.musicHint')}</p>
          </div>
        </SettingsSection>
      </div>
    </Modal>
  );
};
