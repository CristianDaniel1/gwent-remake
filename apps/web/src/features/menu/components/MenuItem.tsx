import { sfx } from '@/shared/audio/audio-manager';
import { cn } from '@/shared/lib/cn';

interface MenuItemProps {
  label: string;
  onClick: () => void;
  autoFocus?: boolean;
  disabled?: boolean;
  note?: string;
  className?: string;
}

export const MenuItem = ({
  label,
  onClick,
  autoFocus,
  disabled = false,
  note,
  className,
}: MenuItemProps) => (
  <button
    type="button"
    onClick={onClick}
    onMouseEnter={disabled ? undefined : () => sfx.play('ui_card')}
    autoFocus={autoFocus}
    disabled={disabled}
    className={cn('menu-item', className)}
  >
    {label}
    {note && <span className="menu-item-note">{note}</span>}
  </button>
);
