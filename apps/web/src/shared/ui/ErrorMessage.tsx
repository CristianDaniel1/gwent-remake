import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../lib/cn';

interface ErrorMessageProps {
  children?: ReactNode;
  className?: string;
}

export const ErrorMessage = ({ children, className }: ErrorMessageProps) => {
  const { t: translate } = useTranslation();
  return (
    <p role="alert" className={cn('text-danger-light', className)}>
      {children ?? translate('server.error')}
    </p>
  );
};
