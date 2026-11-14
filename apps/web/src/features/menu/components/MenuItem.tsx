import { sfx } from '@/shared/audio/audio-manager';

interface MenuItemProps {
  label: string;
  onClick: () => void;
}

export const MenuItem = ({ label, onClick }: MenuItemProps) => (
  <button
    type="button"
    onClick={onClick}
    onMouseEnter={() => sfx.play('ui_card')}
    className="menu-item"
  >
    {label}
  </button>
);
