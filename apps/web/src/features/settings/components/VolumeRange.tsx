import { cn } from '@/shared/lib/cn';

interface VolumeRangeProps {
  value: number;
  onChange: (value: number) => void;
  id?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export const VolumeRange = ({
  value,
  onChange,
  id,
  label,
  disabled,
  className,
}: VolumeRangeProps) => (
  <input
    id={id}
    type="range"
    min={0}
    max={1}
    step={0.05}
    aria-label={label}
    disabled={disabled}
    value={value}
    onChange={(event) => onChange(Number(event.target.value))}
    className={cn('cursor-pointer accent-gold disabled:cursor-not-allowed', className)}
  />
);
