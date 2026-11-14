import { m } from 'motion/react';
import { assets } from '@/shared/lib/assets';
import { SCENE_DRIFT } from '../constants/motion';
import { SCREEN_BACKGROUNDS } from '../data/backgrounds';

interface SceneBackgroundProps {
  screen: keyof typeof SCREEN_BACKGROUNDS;
}

export const SceneBackground = ({ screen }: SceneBackgroundProps) => (
  <div aria-hidden className="absolute inset-0 overflow-hidden">
    <m.div
      initial={{ scale: 1 }}
      animate={{ scale: 1.06 }}
      transition={SCENE_DRIFT}
      className="absolute inset-0 bg-cover bg-center"
      style={{ backgroundImage: `url(${assets.background(SCREEN_BACKGROUNDS[screen])})` }}
    />
  </div>
);
