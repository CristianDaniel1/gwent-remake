import { assets } from '@/shared/lib/assets';
import { cn } from '@/shared/lib/cn';
import { COIN_CROPS } from '../data/notices';

interface CoinFaceProps {
  icon: string;
  className?: string;
}

export const CoinFace = ({ icon, className }: CoinFaceProps) => {
  const crop = COIN_CROPS[icon];
  return (
    <span
      className={cn(
        'absolute inset-0 rounded-full bg-no-repeat [backface-visibility:hidden]',
        className,
      )}
      style={{
        backgroundImage: `url(${assets.icon(icon)})`,
        backgroundSize: `${crop?.size ?? 'contain'} auto`,
        backgroundPosition: `${crop?.x ?? 'center'} ${crop?.y ?? 'center'}`,
      }}
    />
  );
};
