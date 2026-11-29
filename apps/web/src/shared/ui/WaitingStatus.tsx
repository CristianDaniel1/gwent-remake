import { LoaderCircle } from 'lucide-react';

interface WaitingStatusProps {
  text: string;
}

export const WaitingStatus = ({ text }: WaitingStatusProps) => (
  <p role="status" className="flex items-center gap-[0.5cqw] text-[1.05cqw] text-tan">
    <LoaderCircle
      aria-hidden
      className="size-[1.2cqw] animate-spin text-gold motion-reduce:animate-none"
    />
    {text}
  </p>
);
