import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { isDemo } from '@/shared/lib/demo';
import { MAIN_MENU_ENTRIES } from '../data/menu-entries';
import { MenuItem } from './MenuItem';

interface MainMenuProps {
  focusOnline: boolean;
  onOpenOnline: () => void;
  onOpenSettings: () => void;
}

export const MainMenu = ({ focusOnline, onOpenOnline, onOpenSettings }: MainMenuProps) => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  return (
    <>
      {MAIN_MENU_ENTRIES.map((entry) => (
        <MenuItem
          key={entry.path}
          label={translate(entry.label)}
          onClick={() => void navigate(entry.path)}
        />
      ))}
      {isDemo() ? (
        <MenuItem
          label={translate('online.menu')}
          note={translate('demo.onlineUnavailable')}
          onClick={onOpenOnline}
          disabled
        />
      ) : (
        <MenuItem label={translate('online.menu')} onClick={onOpenOnline} autoFocus={focusOnline} />
      )}
      <MenuItem label={translate('menu.settings')} onClick={onOpenSettings} />
    </>
  );
};
