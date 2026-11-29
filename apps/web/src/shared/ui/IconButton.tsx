import type { LucideIcon } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface IconButtonProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  primary?: boolean;
  className?: string;
}

export const IconButton = ({
  icon: Icon,
  label,
  onClick,
  disabled = false,
  size = 'sm',
  primary = false,
  className,
}: IconButtonProps) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={onClick}
    className={cn(
      'icon-button',
      size === 'md' && 'icon-button-md',
      primary && 'icon-button-primary',
      className,
    )}
  >
    <Icon aria-hidden className="size-[55%]" />
  </button>
);
