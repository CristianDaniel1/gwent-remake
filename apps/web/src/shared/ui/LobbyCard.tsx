import type { LucideIcon } from 'lucide-react';
import { useId, type ReactNode } from 'react';

interface LobbyCardProps {
  icon: LucideIcon;
  title: string;
  hint: string;
  children: ReactNode;
}

export const LobbyCard = ({ icon: Icon, title, hint, children }: LobbyCardProps) => {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="lobby-card">
      <span aria-hidden className="lobby-card-icon">
        <Icon className="size-[1.6cqw]" />
      </span>
      <h2 id={titleId} className="lobby-card-title">
        {title}
      </h2>
      <p className="lobby-card-hint">{hint}</p>
      <div className="mt-auto flex w-full flex-col items-center gap-[0.8cqw] pt-[0.4cqw]">
        {children}
      </div>
    </section>
  );
};
