import { DUST_DELAY_SECONDS, DUST_SECONDS } from '../../constants/timings';
import { DUST_MARGIN_CQW, DUST_PUFFS } from '../../data/smoke';
import { SmokeCloud } from './SmokeCloud';

interface LandingDustProps {
  onEnd: () => void;
}

export const LandingDust = ({ onEnd }: LandingDustProps) => (
  <span
    aria-hidden
    className="pointer-events-none absolute z-20 mask-outside motion-reduce:hidden"
    style={{ inset: `-${DUST_MARGIN_CQW}cqw`, padding: `${DUST_MARGIN_CQW}cqw` }}
  >
    <span className="relative block size-full">
      <SmokeCloud
        puffs={DUST_PUFFS}
        durationSeconds={DUST_SECONDS}
        delaySeconds={DUST_DELAY_SECONDS}
        opacity={0.75}
        fromScale={0.7}
        toScale={1.2}
        colorClassName="bg-[#d6c3a0]"
        onset="burst"
        onEnd={onEnd}
      />
    </span>
  </span>
);
