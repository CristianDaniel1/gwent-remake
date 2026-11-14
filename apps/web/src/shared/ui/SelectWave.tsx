import { m } from 'motion/react';
import { SELECT_WAVE_LOOP } from '../constants/motion';

export const SelectWave = () => (
  <m.span
    aria-hidden
    initial={{ opacity: 0, scale: 1 }}
    animate={{ opacity: [0, 0.95, 0], scale: [1, 1.08, 1.28] }}
    transition={SELECT_WAVE_LOOP}
    className="pointer-events-none absolute inset-0 z-20 rounded-[0.3cqw] border-[0.2cqw] border-[#f0a030] shadow-[0_0_1cqw_#e8901c,inset_0_0_0.6cqw_rgba(240,160,48,0.5)]"
  />
);
