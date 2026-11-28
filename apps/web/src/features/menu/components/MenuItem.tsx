import { sfx } from '@/shared/audio/audio-manager';
import { cn } from '@/shared/lib/cn';

interface MenuItemProps {
  label: string;
  onClick: () => void;
  autoFocus?: boolean;
  className?: string;
}

export const MenuItem = ({ label, onClick, autoFocus, className }: MenuItemProps) => (
  <button
    type="button"
    onClick={onClick}
    onMouseEnter={() => sfx.play('ui_card')}
    autoFocus={autoFocus}
    className={cn('menu-item', className)}
  >
    {label}
  </button>
);
