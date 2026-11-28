import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { ONLINE_MENU_ENTRIES } from '../data/menu-entries';
import { MenuItem } from './MenuItem';

interface OnlineMenuProps {
  focusFirst: boolean;
  onBack: () => void;
}

export const OnlineMenu = ({ focusFirst, onBack }: OnlineMenuProps) => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  return (
    <>
      <h2 className="menu-heading">{translate('online.menu')}</h2>
      {ONLINE_MENU_ENTRIES.map((entry, index) => (
        <MenuItem
          key={entry.path}
          label={translate(entry.label)}
          onClick={() => void navigate(entry.path)}
          autoFocus={focusFirst && !index}
        />
      ))}
      <MenuItem label={translate('menu.back')} onClick={onBack} className="menu-item-back" />
    </>
  );
};
