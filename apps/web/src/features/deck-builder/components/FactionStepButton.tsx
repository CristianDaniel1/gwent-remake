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
      'flex cursor-pointer items-center gap-[1cqw] text-body-lg leading-none whitespace-nowrap text-tan/60 transition-colors hover:text-gold-light upright:px-[0.5cqw] upright:py-[0.7cqw]',
      direction === 'previous' ? 'justify-self-end' : 'flex-row-reverse justify-self-start',
    )}
  >
    <span className="upright:hidden">{name}</span>
    <svg
      viewBox="0 0 12 14"
      aria-hidden
      className={cn('h-[1.3cqw] shrink-0 upright:h-[2cqw]', direction === 'next' && 'rotate-180')}
    >
      <path
        d="M11 1 L1 7 L11 13 Z"
        fill="currentColor"
        fillOpacity={0.15}
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  </button>
);
