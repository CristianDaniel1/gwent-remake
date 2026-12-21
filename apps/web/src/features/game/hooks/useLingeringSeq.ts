import { useState } from 'react';

interface LingeringSeq {
  shown: number | undefined;
  end: () => void;
}

/**
 * Keeps an effect on screen after the store drops its animation, until the effect says it ended.
 *
 * @param seq - Sequence of the animation that started the effect, while the store holds it.
 * @returns The sequence to show, if any, and the callback that hides it.
 */
export const useLingeringSeq = (seq: number | undefined): LingeringSeq => {
  const [latest, setLatest] = useState(seq);
  const [ended, setEnded] = useState<number>();
  if (seq !== undefined && seq !== latest) setLatest(seq);
  return {
    shown: latest !== undefined && latest !== ended ? latest : undefined,
    end: () => setEnded(latest),
  };
};
