import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { reportError } from '@/shared/lib/report-error';
import type { CopyStatus } from '../interfaces/clipboard';

interface CopyButtonProps {
  /** Text placed on the clipboard. */
  text: string;
  label?: string;
  className?: string;
}

export const CopyButton = ({ text, label, className }: CopyButtonProps) => {
  const { t: translate } = useTranslation();
  const [status, setStatus] = useState<CopyStatus>('idle');
  const Icon = status === 'copied' ? Check : Copy;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch (error) {
      reportError('copy button: write clipboard', error);
      setStatus('failed');
    }
  };

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className={cn('text-link', status === 'failed' && 'text-danger-light', className)}
    >
      <Icon aria-hidden className="size-[1.1cqw]" />
      <span aria-live="polite">
        {status === 'idle'
          ? (label ?? translate('clipboard.copy'))
          : translate(`clipboard.${status}`)}
      </span>
    </button>
  );
};
