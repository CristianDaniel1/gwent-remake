import { createContext, useContext } from 'react';

/** Frame of the current stage, where overlays are drawn above the whole screen. */
export const StageElementContext = createContext<HTMLElement | null>(null);

/**
 * Reads the frame of the stage the component is in.
 *
 * @returns The stage frame, or null outside a stage or before it mounts.
 */
export const useStageElement = () => useContext(StageElementContext);
