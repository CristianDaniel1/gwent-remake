import { sfx } from '@/shared/audio/audio-manager';
import { cn } from '@/shared/lib/cn';

interface MenuItemProps {
  label: string;
  onClick: () => void;
  autoFocus?: boolean;
  disabled?: boolean;
  className?: string;
}

export const MenuItem = ({
  label,
  onClick,
  autoFocus,
  disabled = false,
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
  </button>
);
