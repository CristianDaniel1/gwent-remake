import { Check } from 'lucide-react';
import { m } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import {
  CAROUSEL_CENTER_GLOW,
  CAROUSEL_HOVER_GLOW,
  CAROUSEL_NO_GLOW,
  CAROUSEL_SLIDE_TRANSITION,
  CAROUSEL_TOP_CQW,
} from '../../constants/carousel';
import { HIDDEN_SLOT, SLOTS, VISIBLE_DISTANCE } from '../../data/carousel';
import type { Slot } from '../../interfaces/carousel';

const slotAt = (offset: number): Slot => {
  const slot = SLOTS[Math.abs(offset)] ?? HIDDEN_SLOT;
  return { ...slot, x: offset < 0 ? 100 - slot.x : slot.x };
};

interface CarouselSlideProps {
  offset: number;
  aspect: number;
  label: string;
  marked: boolean;
  onClick: (() => void) | undefined;
  children: ReactNode;
}

export const CarouselSlide = ({
  offset,
  aspect,
  label,
  marked,
  onClick,
  children,
}: CarouselSlideProps) => {
  const slot = slotAt(offset);
  const isCenter = offset === 0;
  const canHover = !isCenter && !!onClick;
  return (
    <m.div
      initial={{ opacity: 0, scale: 0.78, boxShadow: CAROUSEL_NO_GLOW }}
      animate={{
        left: `${slot.x - slot.w / 2}cqw`,
        width: `${slot.w}cqw`,
        height: `${slot.w / aspect}cqw`,
        opacity: slot.opacity,
        scale: 1,
        filter: 'none',
        boxShadow: isCenter ? CAROUSEL_CENTER_GLOW : CAROUSEL_NO_GLOW,
      }}
      {...(canHover ? { whileHover: { boxShadow: CAROUSEL_HOVER_GLOW } } : {})}
      exit={{
        opacity: 0,
        y: '9cqw',
        scale: 0.5,
        rotate: -10,
        filter: 'grayscale(0.8) brightness(0.5)',
        transition: {
          duration: 0.6,
          ease: [0.55, -0.2, 0.6, 1],
          opacity: { duration: 0.35, delay: 0.3 },
        },
      }}
      transition={CAROUSEL_SLIDE_TRANSITION}
      style={{ top: `${CAROUSEL_TOP_CQW}cqw` }}
      className={cn(
        'absolute rounded-[1.5cqw]',
        isCenter && 'z-10',
        Math.abs(offset) === VISIBLE_DISTANCE && 'pointer-events-none',
      )}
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
  );
};
