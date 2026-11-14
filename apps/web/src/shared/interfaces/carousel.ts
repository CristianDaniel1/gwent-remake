import type { ReactNode } from 'react';

export interface Slot {
  x: number;
  w: number;
  opacity: number;
}

export interface CarouselItem {
  key: string;
  label: string;
  content: ReactNode;
  marked?: boolean;
}
