import { MEDIC_SMOKE_SECONDS } from '../../constants/timings';
import { MEDIC_PUFFS } from '../../data/smoke';
import { AbilityIcon } from './AbilityIcon';
import { SmokeCloud } from './SmokeCloud';

interface MedicSmokeProps {
  withIcon: boolean;
  onEnd: () => void;
}

export const MedicSmoke = ({ withIcon, onEnd }: MedicSmokeProps) => (
  <span aria-hidden className="pointer-events-none absolute inset-0 z-20">
    <SmokeCloud
      puffs={MEDIC_PUFFS}
      durationSeconds={MEDIC_SMOKE_SECONDS}
      opacity={0.95}
      fromScale={0.5}
      toScale={1.5}
      colorClassName="bg-[#4fd04a]"
      onEnd={onEnd}
    />
    {withIcon && <AbilityIcon anim="medic" />}
  </span>
);
