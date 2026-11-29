import type { LucideIcon } from 'lucide-react';

interface HeaderActionProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}

export const HeaderAction = ({ icon: Icon, label, onClick }: HeaderActionProps) => (
  <button type="button" onClick={onClick} className="header-action">
    <Icon aria-hidden className="size-[1.2cqw] shrink-0" />
    {label}
  </button>
);
