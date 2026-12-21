import { AnimatePresence, m } from 'motion/react';
import { assets } from '@/shared/lib/assets';
import type { WeatherKind } from '../interfaces/board';
import { boxIn } from '../lib/layout';
import { useBoardLayout } from '../hooks/useBoardLayout';

interface WeatherOverlayProps {
  weather: WeatherKind | undefined;
}

export const WeatherOverlay = ({ weather }: WeatherOverlayProps) => {
  const { rowFrame, rowParts } = useBoardLayout();
  return (
    <div aria-hidden style={boxIn(rowFrame, rowParts.weather)} className="pointer-events-none z-20">
      <AnimatePresence>
        {weather && (
          <m.div
            key={weather}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ backgroundImage: `url(${assets.icon(`overlay_${weather}`)})` }}
            className="h-full w-full bg-cover bg-bottom bg-no-repeat"
          />
        )}
      </AnimatePresence>
    </div>
  );
};
