import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';

interface CloseButtonProps {
  onClick: () => void;
  className?: string;
}

export const CloseButton = ({ onClick, className }: CloseButtonProps) => {
  const { t: translate } = useTranslation();
  const label = translate('match.close');
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn('close-button', className)}
    >
      <X aria-hidden className="size-[65%]" />
    </button>
  );
};
