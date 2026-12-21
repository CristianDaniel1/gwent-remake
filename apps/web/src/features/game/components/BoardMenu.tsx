import { Keyboard, LogOut, Settings } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MusicToggle, SettingsModal } from '@/features/settings';
import { sfx } from '@/shared/audio/audio-manager';
import { FullscreenToggle } from '@/shared/ui/FullscreenToggle';
import { cn } from '@/shared/lib/cn';
import { box } from '../lib/layout';
import { useBoardLayout } from '../hooks/useBoardLayout';
import type { BoardMatch } from '../interfaces/match';
import { EXIT_LABELS } from '../data/menu';
import { useUiStore } from '../store/ui.store';
import { ExitConfirmModal } from './ExitConfirmModal';
import { KeyboardHelp } from './KeyboardHelp';
import { MENU_ICON_BUTTON } from '../constants/styles';

interface BoardMenuProps {
  mode: BoardMatch['mode'];
  onExit: () => void;
}

export const BoardMenu = ({ mode, onExit }: BoardMenuProps) => {
  const { areas } = useBoardLayout();
  const { t: translate } = useTranslation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmingExit, setConfirmingExit] = useState(false);
  const helpOpen = useUiStore((store) => store.helpOpen);
  const setHelpOpen = useUiStore((store) => store.setHelpOpen);
  const exitLabel = translate(EXIT_LABELS[mode] as 'match.exit');

  const requestExit = () => {
    if (mode === 'replay' || mode === 'spectate') return onExit();
    sfx.play('warning');
    setConfirmingExit(true);
  };

  return (
    <>
      <button
        type="button"
        aria-label={exitLabel}
        title={exitLabel}
        onClick={requestExit}
        style={box(areas.exit)}
        className={cn(MENU_ICON_BUTTON, 'touch-target')}
      >
        <LogOut aria-hidden className="size-full -scale-x-100" />
      </button>
      <button
        type="button"
        aria-label={translate('settings.open')}
        title={translate('settings.open')}
        onClick={() => setSettingsOpen(true)}
        style={box(areas.settings)}
        className={cn(MENU_ICON_BUTTON, 'touch-target')}
      >
        <Settings aria-hidden className="size-full" />
      </button>
      <MusicToggle
        style={box(areas.music)}
        className={cn(MENU_ICON_BUTTON, 'touch-target')}
        iconClassName="size-full"
      />
      <FullscreenToggle
        style={box(areas.fullscreen)}
        className={cn(MENU_ICON_BUTTON, 'touch-target')}
        iconClassName="size-full"
      />
      <button
        type="button"
        aria-label={translate('match.shortcuts')}
        title={translate('match.shortcuts')}
        onClick={() => setHelpOpen(true)}
        style={box(areas.help)}
        className={cn(MENU_ICON_BUTTON, 'pointer-coarse:hidden')}
      >
        <Keyboard aria-hidden className="size-full" />
      </button>

      <AnimatePresence>
        {settingsOpen && <SettingsModal key="settings" onClose={() => setSettingsOpen(false)} />}
        {helpOpen && <KeyboardHelp key="help" onClose={() => setHelpOpen(false)} />}
        {confirmingExit && (
          <ExitConfirmModal key="exit" onExit={onExit} onResume={() => setConfirmingExit(false)} />
        )}
      </AnimatePresence>
    </>
  );
};
