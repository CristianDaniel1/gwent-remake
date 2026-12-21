import { useRef, useState, type DragEvent, type MouseEvent, type PointerEvent } from 'react';
import {
  CAROUSEL_DRAG_THRESHOLD_PX,
  CAROUSEL_EDGE_RESISTANCE,
  CAROUSEL_FLICK_MAX_SLIDES,
  CAROUSEL_FLICK_SECONDS,
} from '../constants/carousel';
import type { Slot } from '../interfaces/carousel';
import { slideTravel } from '../lib/carousel';
import { useSettlingValue } from './useSettlingValue';

interface CarouselDragOptions {
  current: number;
  lastIndex: number;
  slots: readonly Slot[];
  onMove: (index: number) => void;
}

interface CarouselPress {
  pointerId: number;
  startX: number;
  startPosition: number;
  travel: number;
  index: number;
  moved: boolean;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const withResistance = (position: number, lastIndex: number) => {
  const inside = clamp(position, 0, lastIndex);
  return inside + (position - inside) * CAROUSEL_EDGE_RESISTANCE;
};

/**
 * Lets the pointer drag the carousel, following it without rendering on every move.
 *
 * @param options - Centered slide, last slide, slots on screen and the callback that centers a slide.
 * @returns The carousel position in slides, whether it is being dragged and the pointer handlers.
 */
export const useCarouselDrag = ({ current, lastIndex, slots, onMove }: CarouselDragOptions) => {
  const press = useRef<CarouselPress | null>(null);
  const dragged = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const position = useSettlingValue(current, isDragging);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged.current = false;
    press.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startPosition: current,
      travel: slideTravel(slots, event.currentTarget.clientWidth),
      index: current,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const active = press.current;
    if (!active || active.pointerId !== event.pointerId) return;
    if (!active.moved) {
      if (!event.buttons) {
        press.current = null;
        return;
      }
      if (Math.abs(event.clientX - active.startX) < CAROUSEL_DRAG_THRESHOLD_PX) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      position.stop();
      active.moved = true;
      active.startX = event.clientX;
      active.startPosition = position.get();
      active.index = current;
      dragged.current = true;
      setIsDragging(true);
    }

    const travelled = (active.startX - event.clientX) / active.travel;
    position.set(withResistance(active.startPosition + travelled, lastIndex));
    const nearest = clamp(Math.round(position.get()), 0, lastIndex);
    if (nearest === active.index) return;
    active.index = nearest;
    onMove(nearest);
  };

  const onPointerEnd = (event: PointerEvent<HTMLElement>) => {
    const active = press.current;
    if (!active || active.pointerId !== event.pointerId) return;
    press.current = null;
    if (!active.moved) return;

    const carried = clamp(
      position.getVelocity() * CAROUSEL_FLICK_SECONDS,
      -CAROUSEL_FLICK_MAX_SLIDES,
      CAROUSEL_FLICK_MAX_SLIDES,
    );
    setIsDragging(false);
    onMove(clamp(Math.round(position.get() + carried), 0, lastIndex));
  };

  const onClickCapture = (event: MouseEvent) => {
    if (!dragged.current || !event.detail) return;
    dragged.current = false;
    event.stopPropagation();
    event.preventDefault();
  };

  const onDragStart = (event: DragEvent) => event.preventDefault();

  return {
    position,
    isDragging,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onClickCapture,
      onDragStart,
    },
  };
};
