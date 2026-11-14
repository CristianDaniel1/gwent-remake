import { cn } from '@/shared/lib/cn';

interface FactionStepButtonProps {
  direction: 'previous' | 'next';
  name: string;
  label: string;
  onClick: () => void;
}

export const FactionStepButton = ({ direction, name, label, onClick }: FactionStepButtonProps) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    className={cn(
      'flex cursor-pointer items-center gap-[1cqw] text-[1.1cqw] leading-none whitespace-nowrap text-[#8c7b5e] transition-colors hover:text-gold-light',
      direction === 'previous' ? 'justify-self-end' : 'flex-row-reverse justify-self-start',
    )}
  >
    <span>{name}</span>
    <svg
      viewBox="0 0 12 14"
      aria-hidden
      className={cn('h-[1.3cqw] shrink-0', direction === 'next' && 'rotate-180')}
    >
      <path
        d="M11 1 L1 7 L11 13 Z"
        fill="rgba(140,123,94,0.25)"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  </button>
);
