import { useRef, type CSSProperties } from 'react';
import { cn } from '@/shared/lib/cn';
import type { Puff } from '../../interfaces/animations';
import { puffStyle } from '../../lib/smoke';
import { SMOKE_TEXTURES } from '../../data/smoke';

const ONSET_CLASSES = { soft: 'animate-puff', burst: 'animate-puff-burst' } as const;

interface SmokeCloudProps {
  puffs: readonly Puff[];
  durationSeconds: number;
  delaySeconds?: number;
  opacity: number;
  fromScale: number;
  toScale: number;
  colorClassName: string;
  onset?: keyof typeof ONSET_CLASSES;
  onEnd?: () => void;
}

export const SmokeCloud = ({
  puffs,
  durationSeconds,
  delaySeconds = 0,
  opacity,
  fromScale,
  toScale,
  colorClassName,
  onset = 'soft',
  onEnd,
}: SmokeCloudProps) => {
  const ended = useRef(0);
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 z-20 motion-reduce:hidden"
      style={
        {
          '--puff-duration': `${durationSeconds}s`,
          '--puff-opacity': opacity,
          '--puff-from': fromScale,
          '--puff-scale': toScale,
        } as CSSProperties
      }
      onAnimationEnd={() => {
        ended.current += 1;
        if (ended.current === puffs.length) onEnd?.();
      }}
    >
      {puffs.map((puff, index) => (
        <span
          key={`${puff.left}-${puff.top}`}
          className={cn(
            'absolute [translate:-50%_-50%] [mask-size:100%_100%]',
            ONSET_CLASSES[onset],
            colorClassName,
          )}
          style={puffStyle(
            puff,
            SMOKE_TEXTURES[index % SMOKE_TEXTURES.length] ?? 'smoke-a',
            delaySeconds,
          )}
        />
      ))}
    </span>
  );
};
