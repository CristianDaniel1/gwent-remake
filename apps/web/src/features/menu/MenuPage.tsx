import { AnimatePresence, m } from 'motion/react';
import { useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { MusicControls, SettingsModal } from '@/features/settings';
import { IS_DEMO } from '@/shared/config/env';
import { FullscreenToggle } from '@/shared/ui/FullscreenToggle';
import { Stage } from '@/shared/ui/Stage';
import { DemoNotice } from './components/DemoNotice';
import { MainMenu } from './components/MainMenu';
import { MenuTitle } from './components/MenuTitle';
import { OnlineMenu } from './components/OnlineMenu';
import { MENU_SECTION_SLIDE_PX, MENU_SECTION_TRANSITION } from './constants/menu';
import { MENU_STEP_KEYS } from './data/menu-keys';
import { useMenuSection } from './hooks/useMenuSection';
import { focusMenuSibling } from './lib/menu-focus';

export const MenuPage = () => {
  const { t: translate } = useTranslation();
  const { section, openOnline, closeOnline } = useMenuSection();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [switched, setSwitched] = useState(false);

  const slide = section === 'online' ? MENU_SECTION_SLIDE_PX : -MENU_SECTION_SLIDE_PX;

  const switchTo = (open: () => void) => {
    setSwitched(true);
    open();
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && section === 'online') {
      event.preventDefault();
      switchTo(closeOnline);
      return;
    }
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

      <div className="absolute inset-0 flex flex-col items-center pt-[4cqw] upright:pt-[6.4cqw]">
        <MenuTitle />
        <m.nav
          aria-label={translate('menu.label')}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
          onKeyDown={onMenuKeyDown}
          className="menu-panel mt-[2.5cqw]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={section}
              initial={{ opacity: 0, x: slide }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: slide }}
              transition={MENU_SECTION_TRANSITION}
              className="flex flex-col"
            >
              {section === 'online' ? (
                <OnlineMenu focusFirst={switched} onBack={() => switchTo(closeOnline)} />
              ) : (
                <MainMenu
                  focusOnline={switched}
                  onOpenOnline={() => switchTo(openOnline)}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              )}
            </m.div>
          </AnimatePresence>
        </m.nav>
      </div>
      <div className="absolute top-[1.6cqw] right-[1.6cqw] flex items-center gap-[0.8cqw]">
        <MusicControls />
        <FullscreenToggle className="icon-button icon-button-md" iconClassName="size-[55%]" />
      </div>
      {IS_DEMO && <DemoNotice />}

      <AnimatePresence>
        {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
      </AnimatePresence>
    </Stage>
  );
};
