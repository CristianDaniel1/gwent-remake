import type { CSSProperties } from 'react';

/** Where the reaction bubble of each board side sits on the stage, just above the player panel. */
export const EMOTE_BUBBLE_POSITIONS: Record<'top' | 'bottom', CSSProperties> = {
  top: { left: '6%', bottom: '76%' },
  bottom: { left: '6%', bottom: '38.5%' },
};
