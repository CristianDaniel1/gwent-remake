import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { IS_DEMO } from '@/shared/config/env';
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
      {IS_DEMO ? (
        <MenuItem label={translate('online.menu')} onClick={onOpenOnline} disabled />
      ) : (
        <MenuItem label={translate('online.menu')} onClick={onOpenOnline} autoFocus={focusOnline} />
      )}
      <MenuItem label={translate('menu.settings')} onClick={onOpenSettings} />
    </>
  );
};
