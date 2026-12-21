import { Check } from 'lucide-react';
import { m, type Variants } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import {
  CAROUSEL_CENTER_GLOW,
  CAROUSEL_DISCARD_EXIT,
  CAROUSEL_HOVER_GLOW,
  CAROUSEL_LEAVE_EXIT,
  CAROUSEL_NO_GLOW,
  CAROUSEL_SLIDE_TRANSITION,
  CAROUSEL_TOP_CQW,
  UPRIGHT_CAROUSEL_TOP_CQW,
} from '../../constants/carousel';
import { HIDDEN_SLOT, SLOTS, UPRIGHT_SLOTS, VISIBLE_DISTANCE } from '../../data/carousel';
import { useUpright } from '../../hooks/useUpright';
import type { Slot } from '../../interfaces/carousel';

const slotAt = (slots: readonly Slot[], center: Slot, offset: number): Slot => {
  const slot = slots[Math.abs(offset)] ?? HIDDEN_SLOT;
  return { ...slot, x: offset < 0 ? 2 * center.x - slot.x : slot.x };
};

interface CarouselSlideProps {
  itemKey: string;
  offset: number;
  aspect: number;
  label: string;
  marked: boolean;
  onClick: (() => void) | undefined;
  children: ReactNode;
}

export const CarouselSlide = ({
  itemKey,
  offset,
  aspect,
  label,
  marked,
  onClick,
  children,
}: CarouselSlideProps) => {
  const upright = useUpright();
  const slots = upright ? UPRIGHT_SLOTS : SLOTS;
  const center = slots[0] ?? HIDDEN_SLOT;
  const slot = slotAt(slots, center, offset);
  const top = upright ? UPRIGHT_CAROUSEL_TOP_CQW : CAROUSEL_TOP_CQW;
  const scale = slot.w / center.w;
  const isCenter = offset === 0;
  const canHover = !isCenter && !!onClick;
  const variants: Variants = {
    exit: (itemKeys: ReadonlySet<string>) =>
      itemKeys.has(itemKey) ? CAROUSEL_LEAVE_EXIT : CAROUSEL_DISCARD_EXIT,
  };

  return (
    <m.div
      initial={{
        opacity: 0,
        x: `${slot.x - center.x}cqw`,
        scale: scale * 0.78,
      }}
      animate={{
        x: `${slot.x - center.x}cqw`,
        y: 0,
        rotate: 0,
        opacity: slot.opacity,
        scale,
        filter: 'none',
      }}
      {...(canHover ? { whileHover: { boxShadow: CAROUSEL_HOVER_GLOW } } : {})}
      variants={variants}
      exit="exit"
      transition={CAROUSEL_SLIDE_TRANSITION}
      style={{
        top: `${top}cqw`,
        left: `${center.x - center.w / 2}cqw`,
        width: `${center.w}cqw`,
        height: `${center.w / aspect}cqw`,
        transformOrigin: 'top center',
        boxShadow: CAROUSEL_NO_GLOW,
      }}
      className={cn(
        'absolute rounded-[1.5cqw] will-change-[transform,opacity]',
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
  );
};
