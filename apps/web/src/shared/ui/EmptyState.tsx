import type { LucideIcon } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  hint?: string;
  /** One line inside a card or list, instead of the whole free area of a page. */
  compact?: boolean;
  className?: string;
}

export const EmptyState = ({
  icon: Icon,
  title,
  hint,
  compact = false,
  className,
}: EmptyStateProps) => (
  <div className={cn('empty-state', compact && 'empty-state-compact', className)}>
    <Icon
      aria-hidden
      className={cn('shrink-0 text-tan/50', compact ? 'size-[1.2cqw]' : 'size-[3cqw]')}
    />
    <p className={compact ? 'text-body text-tan/80' : 'text-lead text-parchment-dark'}>{title}</p>
    {hint && !compact && (
      <p className="max-w-[40cqw] text-body text-tan upright:max-w-full">{hint}</p>
    )}
  </div>
);
