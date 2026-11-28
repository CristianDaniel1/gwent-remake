import { Info } from 'lucide-react';
import { useId } from 'react';

interface InfoTipProps {
  text: string;
}

export const InfoTip = ({ text }: InfoTipProps) => {
  const tipId = useId();
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        aria-label={text}
        aria-describedby={tipId}
        className="cursor-help text-tan/70 outline-none hover:text-gold-light focus-visible:text-gold-light"
      >
        <Info aria-hidden className="size-[0.9cqw]" />
      </button>
      <span id={tipId} role="tooltip" className="info-tip">
        {text}
      </span>
    </span>
  );
};
