import { useUpright } from '@/shared/hooks/useUpright';
import { UPRIGHT_LAYOUT, WIDE_LAYOUT } from '../data/layout';
import type { BoardLayout } from '../interfaces/layout';

/**
 * Picks where the board areas are drawn on the current screen.
 *
 * @returns The upright layout on tall screens, otherwise the wide one.
 */
export const useBoardLayout = (): BoardLayout => (useUpright() ? UPRIGHT_LAYOUT : WIDE_LAYOUT);
