import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, m, useIsPresent } from 'motion/react';
import { useId, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { sfx } from '@/shared/audio/audio-manager';
import { CARD_ASPECT, CAROUSEL_TOP_CQW, UPRIGHT_CAROUSEL_TOP_CQW } from '../../constants/carousel';
import { SLOTS, UPRIGHT_SLOTS, VISIBLE_DISTANCE } from '../../data/carousel';
import { useCarouselDrag } from '../../hooks/useCarouselDrag';
import { useCarouselKeys } from '../../hooks/useCarouselKeys';
import { useUpright } from '../../hooks/useUpright';
import { useWheelStep } from '../../hooks/useWheelStep';
import { cn } from '../../lib/cn';
import { CloseButton } from '../CloseButton';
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
  const upright = useUpright();
  const slots = upright ? UPRIGHT_SLOTS : SLOTS;
  const lastIndex = Math.max(0, items.length - 1);
  const current = Math.min(index, lastIndex);
  const hasItems = !!items.length;
  const itemKeys = new Set(items.map((item) => item.key));

  const moveTo = (next: number) => {
    if (next === current) return;
    setIndex(next);
    sfx.play('ui_card');
  };
  const shift = (step: number) => moveTo(Math.max(0, Math.min(lastIndex, current + step)));
  const select = () => {
    if (hasItems && onSelect) onSelect(current);
  };
  useCarouselKeys(dialogRef, isPresent, { shift, select, onClose });
  const onWheel = useWheelStep(shift);
  const { position, isDragging, dragHandlers } = useCarouselDrag({
    current,
    lastIndex,
    slots,
    onMove: moveTo,
  });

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
        {...dragHandlers}
        className={cn('absolute inset-0 touch-pan-y select-none', isDragging && 'cursor-grabbing')}
      >
        {progress && <CarouselProgress used={progress.used} total={progress.total} />}

        <h2
          id={titleId}
          className="overlay-title absolute top-[12%] flex h-[7.5%] w-full items-center justify-center upright:top-[4cqw] upright:h-[4cqw] upright:px-[4cqw] upright:text-center upright:text-[1.6cqw] upright:leading-tight"
        >
          {title}
        </h2>

        <AnimatePresence initial={false} custom={itemKeys}>
          {items.map((item, itemIndex) => {
            const offset = itemIndex - current;
            if (Math.abs(offset) > VISIBLE_DISTANCE) return null;
            const isCenter = offset === 0;
            return (
              <CarouselSlide
                key={item.key}
                itemKey={item.key}
                index={itemIndex}
                isCenter={isCenter}
                position={position}
                slots={slots}
                top={upright ? UPRIGHT_CAROUSEL_TOP_CQW : CAROUSEL_TOP_CQW}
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
          <CloseButton
            onClick={onClose}
            className="absolute top-[13%] right-[2%] z-10 size-[3cqw] upright:top-[1cqw]"
          />
        )}

        {footer && (
          <footer className="absolute top-[92%] left-1/2 flex w-max -translate-x-1/2 gap-[1.4cqw]">
            {footer}
          </footer>
        )}
      </div>
    </m.div>
  );
};
