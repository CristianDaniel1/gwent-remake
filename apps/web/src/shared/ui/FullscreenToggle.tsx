import { Maximize, Minimize } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useFullscreen } from '../hooks/useFullscreen';

interface FullscreenToggleProps {
  className?: string;
  iconClassName?: string;
  style?: CSSProperties;
}

export const FullscreenToggle = ({ className, iconClassName, style }: FullscreenToggleProps) => {
  const { t: translate } = useTranslation();
  const { supported, active, toggle } = useFullscreen();
  if (!supported) return null;
  const Icon = active ? Minimize : Maximize;
  const label = translate(active ? 'fullscreen.exit' : 'fullscreen.enter');

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => void toggle()}
      style={style}
      className={className}
    >
      <Icon aria-hidden className={iconClassName} />
    </button>
  );
};
