import { assets } from '@/shared/lib/assets';
import { SCREEN_BACKGROUNDS } from '../data/backgrounds';

interface SceneBackgroundProps {
  screen: keyof typeof SCREEN_BACKGROUNDS;
}

export const SceneBackground = ({ screen }: SceneBackgroundProps) => (
  <div aria-hidden className="absolute inset-0 overflow-hidden">
    <div
      className="scene-drift absolute inset-0 animate-scene-drift bg-cover bg-center motion-reduce:animate-none"
      style={{ backgroundImage: `url(${assets.background(SCREEN_BACKGROUNDS[screen])})` }}
    />
  </div>
);
