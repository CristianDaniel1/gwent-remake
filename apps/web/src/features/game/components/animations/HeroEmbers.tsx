import { m } from 'motion/react';
import { HERO_EMBER_SECONDS, HERO_FLAME_DELAY_SECONDS } from '../../constants/timings';
import { HERO_EMBERS } from '../../data/hero-flames';

export const HeroEmbers = () => (
  <>
    {HERO_EMBERS.map((ember) => (
      <m.span
        key={`${ember.left}-${ember.top}`}
        aria-hidden
        initial={{ opacity: 0, x: '0cqw', y: '0cqw' }}
        animate={{
          opacity: [0, 1, 0],
          x: ['0cqw', `${ember.driftX}cqw`],
          y: ['0cqw', `${ember.driftY}cqw`],
        }}
        transition={{
          duration: HERO_EMBER_SECONDS,
          delay: HERO_FLAME_DELAY_SECONDS + ember.delay,
          ease: 'easeOut',
        }}
        className="absolute size-[0.25cqw] rounded-full bg-[#ffcf60] shadow-[0_0_0.3cqw_0.08cqw_#ff7a10]"
        style={{ left: `${ember.left}%`, top: `${ember.top}%` }}
      />
    ))}
  </>
);
