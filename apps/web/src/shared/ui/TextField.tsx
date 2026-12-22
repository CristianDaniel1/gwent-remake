import type { LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

interface TextFieldProps extends ComponentProps<'input'> {
  id: string;
  label: string;
  icon?: LucideIcon;
  action?: ReactNode;
  hideLabel?: boolean;
}

export const TextField = ({
  id,
  label,
  icon: Icon,
  action,
  hideLabel = false,
  className,
  ...props
}: TextFieldProps) => (
  <div className={cn('flex flex-col gap-[0.35cqw]', className)}>
    <label htmlFor={id} className={hideLabel ? 'sr-only' : 'eyebrow'}>
      {label}
    </label>
    <div className="text-field">
      {Icon && <Icon aria-hidden className="size-[1.1cqw] shrink-0 text-tan/70" />}
      <input
        id={id}
        className="min-w-0 flex-1 bg-transparent text-parchment outline-none placeholder:text-tan/50"
        {...props}
      />
      {action}
    </div>
  </div>
);
