import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, m, useIsPresent } from 'motion/react';
import { useId, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { sfx } from '@/shared/audio/audio-manager';
import { CARD_ASPECT } from '../../constants/carousel';
import { VISIBLE_DISTANCE } from '../../data/carousel';
import { useCarouselKeys } from '../../hooks/useCarouselKeys';
import { useWheelStep } from '../../hooks/useWheelStep';
import type { CarouselItem } from '../../interfaces/carousel';
import { CarouselProgress } from './CarouselProgress';
import { CarouselSlide } from './CarouselSlide';

export interface CarouselProps {
  title: string;
  items: readonly CarouselItem[];
  startIndex?: number | undefined;
  aspect?: number | undefined;
  onSelect?: ((index: number) => void) | undefined;
  selectLabel?: string | undefined;
  details?: ((index: number) => ReactNode) | undefined;
  previousLabel?: string | undefined;
  nextLabel?: string | undefined;
  onClose?: (() => void) | undefined;
  footer?: ReactNode;
  progress?: { used: number; total: number } | undefined;
}

export const Carousel = ({
  title,
  items,
  startIndex = 0,
  aspect = CARD_ASPECT,
  onSelect,
  selectLabel,
  details,
  previousLabel,
  nextLabel,
  onClose,
  footer,
  progress,
}: CarouselProps) => {
  const { t: translate } = useTranslation();
  const titleId = useId();
  const isPresent = useIsPresent();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(() => Math.max(0, startIndex));
  const current = Math.min(index, Math.max(0, items.length - 1));
  const hasItems = !!items.length;

  const shift = (step: number) => {
    const next = Math.max(0, Math.min(items.length - 1, current + step));
    if (next === current) return;
    setIndex(next);
    sfx.play('ui_card');
  };
  const select = () => {
    if (hasItems && onSelect) onSelect(current);
  };
  useCarouselKeys(dialogRef, isPresent, { shift, select, onClose });
  const onWheel = useWheelStep(shift);

  const slideClick = (offset: number) => {
    if (offset) return () => shift(offset);
    return onSelect ? select : undefined;
  };

  const slideLabel = (item: CarouselItem, isCenter: boolean) =>
    isCenter && onSelect && selectLabel ? `${selectLabel}: ${item.label}` : item.label;

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      inert={!isPresent}
      aria-hidden={!isPresent}
      onWheel={onWheel}
      className="absolute inset-0 z-50 bg-black/85"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-carousel
        className="absolute inset-0"
      >
        {progress && <CarouselProgress used={progress.used} total={progress.total} />}

        <h2
          id={titleId}
          className="overlay-title absolute top-[12%] flex h-[7.5%] w-full items-center justify-center"
        >
          {title}
        </h2>

        <AnimatePresence initial={false}>
          {items.map((item, itemIndex) => {
            const offset = itemIndex - current;
            if (Math.abs(offset) > VISIBLE_DISTANCE) return null;
            const isCenter = offset === 0;
            return (
              <CarouselSlide
                key={item.key}
                offset={offset}
                aspect={aspect}
                label={slideLabel(item, isCenter)}
                marked={!!item.marked}
                onClick={slideClick(offset)}
              >
                {item.content}
              </CarouselSlide>
            );
          })}
        </AnimatePresence>

        {hasItems && details?.(current)}

        <button
          type="button"
          aria-label={previousLabel ?? translate('match.previous')}
          disabled={current <= 0}
          onClick={() => shift(-1)}
          className="carousel-arrow left-[2%]"
        >
          <ChevronLeft aria-hidden className="size-[70%]" />
        </button>
        <button
          type="button"
          aria-label={nextLabel ?? translate('match.next')}
          disabled={current >= items.length - 1}
          onClick={() => shift(1)}
          className="carousel-arrow right-[2%]"
        >
          <ChevronRight aria-hidden className="size-[70%]" />
        </button>

        {onClose && (
          <button
            type="button"
            aria-label={translate('match.close')}
            title={translate('match.close')}
            onClick={onClose}
            className="absolute top-[13%] right-[2%] z-10 flex size-[3cqw] cursor-pointer items-center justify-center rounded-full border-[0.12cqw] border-gold bg-ink/60 text-gold hover:bg-gold/20"
          >
            <X aria-hidden className="size-[70%]" />
          </button>
        )}

        {footer && (
          <footer className="absolute top-[92%] left-1/2 flex -translate-x-1/2 gap-[0.8cqw]">
            {footer}
          </footer>
        )}
      </div>
    </m.div>
  );
};
