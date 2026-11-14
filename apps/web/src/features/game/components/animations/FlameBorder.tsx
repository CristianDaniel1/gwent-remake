import { m } from 'motion/react';
import { useId } from 'react';
import {
  HERO_FLAME_BURN_SECONDS,
  HERO_FLAME_DELAY_SECONDS,
  HERO_FLAME_RUN_SECONDS,
} from '../../constants/timings';
import { HERO_FLAME_LEFT_PATH, HERO_FLAME_RIGHT_PATH } from '../../data/hero-flames';

const FLAME_PATHS = [HERO_FLAME_LEFT_PATH, HERO_FLAME_RIGHT_PATH];

export const FlameBorder = () => {
  const id = useId();
  const gradientId = `${id}-flame`;
  const filterId = `${id}-burn`;
  return (
    <m.svg
      aria-hidden
      viewBox="0 0 70 100"
      preserveAspectRatio="none"
      initial={{ opacity: 1 }}
      animate={{ opacity: [1, 1, 0] }}
      transition={{
        duration: HERO_FLAME_BURN_SECONDS,
        times: [0, 0.65, 1],
        delay: HERO_FLAME_DELAY_SECONDS,
      }}
      className="absolute -top-[6%] -left-[6%] size-[112%] overflow-visible"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#ff4a00" />
          <stop offset="45%" stopColor="#ff9a1a" />
          <stop offset="100%" stopColor="#ffe9a0" />
        </linearGradient>
        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09 0.18" numOctaves="2" seed="3">
            <animate
              attributeName="baseFrequency"
              dur="0.45s"
              values="0.09 0.18;0.12 0.26;0.09 0.18"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale="9" />
          <feGaussianBlur stdDeviation="0.6" result="flame" />
          <feGaussianBlur in="flame" stdDeviation="3" result="glow" />
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="glow" />
            <feMergeNode in="flame" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${filterId})`} transform="scale(0.893) translate(4.2 6)">
        {FLAME_PATHS.map((path) => (
          <m.path
            key={path}
            d={path}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={5}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: HERO_FLAME_RUN_SECONDS,
              delay: HERO_FLAME_DELAY_SECONDS,
              ease: 'easeIn',
            }}
          />
        ))}
      </g>
    </m.svg>
  );
};
