import { m } from 'motion/react';
import type { CoinFaces } from '../interfaces/notices';
import { COIN_PERSPECTIVE_PX } from '../constants/ui';
import { COIN_FLIP_SECONDS } from '../constants/timings';
import { CoinFace } from './CoinFace';

interface CoinFlipProps {
  faces: CoinFaces;
}

export const CoinFlip = ({ faces }: CoinFlipProps) => (
  <div aria-hidden className="relative -my-[1.2cqw] mr-[1.5cqw] size-[8.65cqw] shrink-0">
    <m.span
      initial={{ opacity: 0, scaleX: 0.4 }}
      animate={{ opacity: [0, 0.5, 0.15, 0.6], scaleX: [0.4, 0.9, 0.4, 0.9] }}
      transition={{ duration: COIN_FLIP_SECONDS, times: [0, 0.15, 0.5, 1] }}
      className="absolute inset-x-[10%] -bottom-[18%] h-[14%] rounded-[50%] bg-black blur-[0.4cqw]"
    />
    <m.div
      initial={{ y: '0%', scale: 0.7 }}
      animate={{ y: ['0%', '-95%', '0%', '-8%', '0%'], scale: [0.7, 1.15, 1, 1, 1] }}
      transition={{
        duration: COIN_FLIP_SECONDS,
        times: [0, 0.45, 0.8, 0.9, 1],
        ease: ['easeOut', 'easeIn', 'easeOut', 'easeIn'],
      }}
      className="absolute inset-0"
    >
      <m.div
        initial={{ rotateX: 0 }}
        animate={{ rotateX: 1800 }}
        style={{ transformPerspective: COIN_PERSPECTIVE_PX }}
        transition={{ duration: COIN_FLIP_SECONDS * 0.8, ease: [0.25, 0.6, 0.35, 1] }}
        className="absolute inset-0 [transform-style:preserve-3d]"
      >
        <CoinFace icon={faces.up} />
        <CoinFace icon={faces.down} className="[transform:rotateX(180deg)]" />
      </m.div>
    </m.div>
  </div>
);
