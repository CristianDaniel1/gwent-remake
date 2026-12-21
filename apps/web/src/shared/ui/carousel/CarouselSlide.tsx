import { Check } from 'lucide-react';
import { m, useTransform, type MotionValue, type Variants } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import {
  CAROUSEL_CENTER_GLOW,
  CAROUSEL_DISCARD_EXIT,
  CAROUSEL_HOVER_GLOW,
  CAROUSEL_LEAVE_EXIT,
  CAROUSEL_NO_GLOW,
  CAROUSEL_SLIDE_TRANSITION,
} from '../../constants/carousel';
import { HIDDEN_SLOT } from '../../data/carousel';
import { useSettlingValue } from '../../hooks/useSettlingValue';
import type { Slot } from '../../interfaces/carousel';
import { slotAt } from '../../lib/carousel';

interface CarouselSlideProps {
  itemKey: string;
  index: number;
  isCenter: boolean;
  position: MotionValue<number>;
  slots: readonly Slot[];
  top: number;
  aspect: number;
  label: string;
  marked: boolean;
  onClick: (() => void) | undefined;
  children: ReactNode;
}

export const CarouselSlide = ({
  itemKey,
  index,
  isCenter,
  position,
  slots,
  top,
  aspect,
  label,
  marked,
  onClick,
  children,
}: CarouselSlideProps) => {
  const place = useSettlingValue(index);
  const center = slots[0] ?? HIDDEN_SLOT;
  const slot = useTransform(() => slotAt(slots, place.get() - position.get()));
  const x = useTransform(() => `${slot.get().x - center.x}cqw`);
  const scale = useTransform(() => slot.get().w / center.w);
  const opacity = useTransform(() => slot.get().opacity);
  const pointerEvents = useTransform(() => (slot.get().opacity ? 'auto' : 'none'));
  const canHover = !isCenter && !!onClick;
  const variants: Variants = {
    exit: (itemKeys: ReadonlySet<string>) =>
      itemKeys.has(itemKey) ? CAROUSEL_LEAVE_EXIT : CAROUSEL_DISCARD_EXIT,
  };

  return (
    <m.div
      style={{
        x,
        scale,
        opacity,
        pointerEvents,
        top: `${top}cqw`,
        left: `${center.x - center.w / 2}cqw`,
        width: `${center.w}cqw`,
        height: `${center.w / aspect}cqw`,
        transformOrigin: 'top center',
      }}
      className={cn('absolute will-change-[transform,opacity]', isCenter && 'z-10')}
    >
      <m.div
        initial={{ opacity: 0, scale: 0.78 }}
        animate={{ opacity: 1, y: 0, rotate: 0, scale: 1, filter: 'none' }}
        {...(canHover ? { whileHover: { boxShadow: CAROUSEL_HOVER_GLOW } } : {})}
        variants={variants}
        exit="exit"
        transition={CAROUSEL_SLIDE_TRANSITION}
        style={{ transformOrigin: 'top center', boxShadow: CAROUSEL_NO_GLOW }}
        className="size-full rounded-[1.5cqw]"
      >
        {onClick ? (
          <button
            type="button"
            aria-label={label}
            onClick={onClick}
            className="block size-full cursor-pointer rounded-[1.5cqw]"
          >
            {children}
          </button>
        ) : (
          <div className="size-full rounded-[1.5cqw]">{children}</div>
        )}
        <m.span
          aria-hidden
          initial={false}
          animate={{ opacity: isCenter ? 1 : 0 }}
          transition={CAROUSEL_SLIDE_TRANSITION}
          style={{ boxShadow: CAROUSEL_CENTER_GLOW }}
          className="pointer-events-none absolute -inset-[0.3cqw] rounded-[1.7cqw] border-[0.3cqw] border-gold"
        />
        {marked && (
          <span
            aria-hidden
            className="pointer-events-none absolute top-[3%] right-[5%] flex size-[2.4cqw] items-center justify-center rounded-full border-[0.15cqw] border-gold bg-ink/90 text-gold-light"
          >
            <Check className="size-[70%]" />
          </span>
        )}
      </m.div>
    </m.div>
  );
};
