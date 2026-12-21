import type { PlayerId } from '@gwent/engine';
import { useLingeringSeq } from '../../hooks/useLingeringSeq';
import { useGameStore } from '../../store/game.store';
import { MedicSmoke } from './MedicSmoke';

interface GraveAnimationProps {
  player: PlayerId;
}

export const GraveAnimation = ({ player }: GraveAnimationProps) => {
  const seq = useGameStore((store) =>
    store.animations?.graves.includes(player) ? store.animations.seq : undefined,
  );
  const smoke = useLingeringSeq(seq);
  return smoke.shown ? (
    <MedicSmoke key={smoke.shown} withIcon={seq !== undefined} onEnd={smoke.end} />
  ) : null;
};
