import { m } from 'motion/react';
import { HERO_FLAME_DELAY_SECONDS, HERO_SMOKE_SECONDS } from '../../constants/timings';
import { HERO_SMOKE_PUFFS } from '../../data/hero-flames';

export const HeroSmoke = () => (
  <>
    {HERO_SMOKE_PUFFS.map((puff) => (
      <m.span
        key={`${puff.left}-${puff.top}`}
        aria-hidden
        initial={{ opacity: 0, scale: 0.5, y: '0%' }}
        animate={{
          opacity: [0, 0.85, 0.6, 0],
          scale: [0.6, 1.4, 1.9, 2.3],
          y: ['0%', '-15%', '-35%', '-55%'],
        }}
        transition={{
          duration: HERO_SMOKE_SECONDS,
          delay: HERO_FLAME_DELAY_SECONDS + puff.delay * 0.5,
          ease: 'easeOut',
        }}
        className="absolute rounded-full bg-[radial-gradient(circle,rgba(170,160,150,0.95)_0%,rgba(100,95,90,0.6)_45%,transparent_70%)] blur-[0.25cqw]"
        style={{
          left: `${puff.left}%`,
          top: `${puff.top}%`,
          width: `${puff.size}%`,
          aspectRatio: '1',
          translate: '-25% -25%',
        }}
      />
    ))}
  </>
);
