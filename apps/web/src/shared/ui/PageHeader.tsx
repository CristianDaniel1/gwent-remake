import type { ReactNode } from 'react';
import { BackButton } from './BackButton';

interface PageHeaderProps {
  onBack: () => void;
  backLabel?: string;
  /** Page action shown in the top right corner. */
  action?: ReactNode;
  /** Page title; leave it out when the page draws its own heading. */
  title?: string;
  subtitle?: string;
}

export const PageHeader = ({ onBack, backLabel, action, title, subtitle }: PageHeaderProps) => (
  <>
    <div className="page-toolbar">
      <BackButton onClick={onBack} {...(backLabel && { label: backLabel })} />
      {action}
    </div>
    {title && (
      <header className="flex flex-col items-center gap-[0.4cqw] text-center">
        <h1 className="page-title">{title}</h1>
        {subtitle && (
          <p className="max-w-[55cqw] text-body text-tan upright:max-w-full">{subtitle}</p>
        )}
      </header>
    )}
  </>
);
