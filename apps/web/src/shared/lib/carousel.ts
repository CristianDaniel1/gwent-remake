import { HIDDEN_SLOT } from '../data/carousel';
import type { Slot } from '../interfaces/carousel';

const blend = (from: number, to: number, share: number) => from + (to - from) * share;

/**
 * Finds where a slide is drawn, also while it is between two slots.
 *
 * @param slots - Slots by distance to the center.
 * @param offset - Signed distance to the center, in slides.
 * @returns The position, width and opacity of the slide.
 */
export const slotAt = (slots: readonly Slot[], offset: number): Slot => {
  const distance = Math.min(Math.abs(offset), slots.length - 1);
  const nearIndex = Math.floor(distance);
  const near = slots[nearIndex] ?? HIDDEN_SLOT;
  const far = slots[nearIndex + 1] ?? near;
  const share = distance - nearIndex;
  const centerX = slots[0]?.x ?? near.x;
  const x = blend(near.x, far.x, share);

  return {
    x: offset < 0 ? 2 * centerX - x : x,
    w: blend(near.w, far.w, share),
    opacity: blend(near.opacity, far.opacity, share),
  };
};

/**
 * Measures how far the pointer travels to move the carousel by one slide.
 *
 * @param slots - Slots by distance to the center.
 * @param stageWidth - Width of the carousel on screen, in pixels.
 * @returns The distance between the center slot and the next one, in pixels.
 */
export const slideTravel = (slots: readonly Slot[], stageWidth: number): number => {
  const [center = HIDDEN_SLOT, next = HIDDEN_SLOT] = slots;
  return (stageWidth * (next.x - center.x)) / (2 * center.x);
};
