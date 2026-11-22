import { AnimatePresence, m } from 'motion/react';
import { useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { SettingsModal } from '@/features/settings';
import { Stage } from '@/shared/ui/Stage';
import { MenuItem } from './components/MenuItem';
import { MenuTitle } from './components/MenuTitle';
import { MENU_STEP_KEYS } from './data/menu-keys';
import { focusMenuSibling } from './lib/menu-focus';

export const MenuPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const onMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const step = MENU_STEP_KEYS[event.key];
    if (!step) return;
    event.preventDefault();
    focusMenuSibling(event.currentTarget, step);
  };

  return (
    <Stage scene="menu">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_25%,rgba(0,0,0,0.8)_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/60"
      />

      <div className="absolute inset-0 flex flex-col items-center pt-[4cqw]">
        <MenuTitle />
        <m.nav
          aria-label={translate('menu.label')}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
          onKeyDown={onMenuKeyDown}
          className="menu-panel mt-[2.5cqw]"
        >
          <MenuItem
            label={translate('menu.playVsBot')}
            onClick={() => void navigate('/deck-builder')}
          />
          <MenuItem label={translate('campaign.menu')} onClick={() => void navigate('/campaign')} />
          <MenuItem label={translate('daily.menu')} onClick={() => void navigate('/daily')} />
          <MenuItem label={translate('puzzles.menu')} onClick={() => void navigate('/puzzles')} />
          <MenuItem label={translate('tutorial.menu')} onClick={() => void navigate('/tutorial')} />
          <MenuItem label={translate('online.menu')} onClick={() => void navigate('/online')} />
          <MenuItem
            label={translate('tournaments.menu')}
            onClick={() => void navigate('/tournaments')}
          />
          <MenuItem
            label={translate('collection.menu')}
            onClick={() => void navigate('/collection')}
          />
          <MenuItem
            label={translate('achievements.menu')}
            onClick={() => void navigate('/achievements')}
          />
          <MenuItem label={translate('history.menu')} onClick={() => void navigate('/history')} />
          <MenuItem label={translate('account.menu')} onClick={() => void navigate('/account')} />
          <MenuItem label={translate('menu.settings')} onClick={() => setSettingsOpen(true)} />
        </m.nav>
      </div>

      <AnimatePresence>
        {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
      </AnimatePresence>
    </Stage>
  );
};
