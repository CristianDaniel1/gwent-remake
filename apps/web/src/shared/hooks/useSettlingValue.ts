import { animateMotionValue, useMotionValue } from 'motion/react';
import { useEffect } from 'react';
import { CAROUSEL_SLIDE_TRANSITION } from '../constants/carousel';
import { prefersReducedMotion } from '../lib/motion';

/**
 * Keeps a motion value that glides to a target whenever the target changes.
 *
 * @param target - Number to settle on.
 * @param held - Whether something else is moving the value, so it must not settle.
 * @returns The motion value, which starts at the target.
 */
export const useSettlingValue = (target: number, held = false) => {
  const value = useMotionValue(target);

  useEffect(() => {
    if (held || value.get() === target) return;
    if (prefersReducedMotion()) {
      value.jump(target);
      return;
    }
    void value.start(animateMotionValue('', value, target, CAROUSEL_SLIDE_TRANSITION));
    return () => value.stop();
  }, [value, target, held]);

  return value;
};
