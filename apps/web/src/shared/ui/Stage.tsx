import { useState, type ReactNode } from 'react';
import { assets } from '@/shared/lib/assets';
import { StageElementContext } from '../hooks/useStageElement';
import { cn } from '@/shared/lib/cn';
import { SCREEN_BACKGROUNDS } from '../data/backgrounds';
import { SceneBackground } from './SceneBackground';

interface StageProps {
  children: ReactNode;
  background?: string;
  scene?: keyof typeof SCREEN_BACKGROUNDS;
  className?: string;
}

const backdropOf = (background: string | undefined, scene: StageProps['scene']) => {
  if (scene) return assets.background(SCREEN_BACKGROUNDS[scene]);
  return background ?? assets.board();
};

export const Stage = ({ children, background, scene, className }: StageProps) => {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-black">
      <div
        aria-hidden

        className="absolute -inset-[6%] bg-cover bg-center blur-2xl brightness-[0.32] saturate-[0.8]"
        style={{ backgroundImage: `url(${backdropOf(background, scene)})` }}
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.75)_100%)]"
      />
      <div
        ref={setFrame}
        data-stage
        className={cn(
          'relative aspect-video w-[min(100vw,177.78vh)] bg-ink bg-cover bg-center shadow-[0_0_5vmin_rgba(0,0,0,0.95)]',
          className,
        )}
        style={{
          containerType: 'size',
          ...(background ? { backgroundImage: `url(${background})` } : {}),
        }}
      >
        {scene && <SceneBackground screen={scene} />}
        <StageElementContext value={frame}>{children}</StageElementContext>
      </div>
    </div>
  );
};
