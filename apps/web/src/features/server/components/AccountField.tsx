import type { LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

interface AccountFieldProps extends ComponentProps<'input'> {
  id: string;
  label: string;
  icon: LucideIcon;
  action?: ReactNode;
}

export const AccountField = ({ id, label, icon: Icon, action, ...props }: AccountFieldProps) => (
  <div className="flex flex-col gap-[0.35cqw]">
    <label htmlFor={id} className="text-[0.8cqw] tracking-[0.15em] text-tan uppercase">
      {label}
    </label>
    <div className="account-field">
      <Icon aria-hidden className="size-[1.1cqw] shrink-0 text-tan/70" />
      <input
        id={id}
        className="min-w-0 flex-1 bg-transparent text-parchment outline-none"
        {...props}
      />
      {action}
    </div>
  </div>
);
