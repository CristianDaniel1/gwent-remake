import type { CSSProperties } from 'react';
import { assets } from '@/shared/lib/assets';
import type { Puff, SmokeTexture } from '../interfaces/animations';

/**
 * Places a smoke puff, picks its texture and hands its drift to the puff keyframes.
 *
 * @param puff - Start, size, turn and drift of the puff.
 * @param texture - Smoke texture that shapes the puff.
 * @param delaySeconds - Wait of the whole cloud, in seconds.
 * @returns The inline style of the puff.
 */
export const puffStyle = (puff: Puff, texture: SmokeTexture, delaySeconds: number): CSSProperties =>
  ({
    left: `${puff.left}%`,
    top: `${puff.top}%`,
    width: `${puff.size}%`,
    aspectRatio: puff.aspect ?? 1,
    '--puff-rotate': `${puff.rotate}deg`,
    maskImage: `url(${assets.fx(texture)})`,
    '--puff-x': `${puff.driftX}cqw`,
    '--puff-y': `${puff.driftY}cqw`,
    '--puff-spin': `${puff.spin}deg`,
    '--puff-delay': `${delaySeconds + puff.delay}s`,
  }) as CSSProperties;
