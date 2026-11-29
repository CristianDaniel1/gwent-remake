import { cn } from '@/shared/lib/cn';

interface ProgressMeterProps {
  label: string;
  value: number;
  max: number;
  className?: string;
}

export const ProgressMeter = ({ label, value, max, className }: ProgressMeterProps) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={max}
    aria-valuenow={value}
    className={cn('progress-meter', className)}
  >
    <div className="progress-meter-fill" style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
  </div>
);
