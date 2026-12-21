import { SPY_SMOKE_DELAY_SECONDS, SPY_SMOKE_SECONDS } from '../../constants/timings';
import { SPY_PUFFS } from '../../data/smoke';
import { SmokeCloud } from './SmokeCloud';

interface SpySmokeProps {
  onEnd: () => void;
}

export const SpySmoke = ({ onEnd }: SpySmokeProps) => (
  <SmokeCloud
    puffs={SPY_PUFFS}
    durationSeconds={SPY_SMOKE_SECONDS}
    delaySeconds={SPY_SMOKE_DELAY_SECONDS}
    opacity={1}
    fromScale={0.5}
    toScale={1.45}
    colorClassName="bg-[#7d7d7d]"
    onEnd={onEnd}
  />
);
