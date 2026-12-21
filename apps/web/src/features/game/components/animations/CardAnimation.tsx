import type { CardInstanceId } from '@gwent/engine';
import { useLingeringSeq } from '../../hooks/useLingeringSeq';
import { useGameStore } from '../../store/game.store';
import { AbilityIcon } from './AbilityIcon';
import { BurnAnimation } from './BurnAnimation';
import { HeroFlames } from './HeroFlames';
import { LandingDust } from './LandingDust';
import { SpySmoke } from './SpySmoke';

interface CardAnimationProps {
  id: CardInstanceId;
}

export const CardAnimation = ({ id }: CardAnimationProps) => {
  const burning = useGameStore((store) => store.burning.includes(id));
  const anim = useGameStore((store) => store.animations?.cards[id]);
  const heroLanding = useGameStore((store) => store.animations?.heroes.includes(id) ?? false);
  const landingSeq = useGameStore((store) =>
    store.animations?.landings.includes(id) ? store.animations.seq : undefined,
  );
  const spySeq = useGameStore((store) =>
    store.animations?.cards[id] === 'spy' ? store.animations.seq : undefined,
  );
  const seq = useGameStore((store) => (anim || heroLanding ? store.animations?.seq : undefined));
  const dust = useLingeringSeq(landingSeq);
  const spySmoke = useLingeringSeq(spySeq);

  if (burning) return <BurnAnimation />;
  return (
    <>
      {heroLanding && <HeroFlames key={`hero-${seq}`} />}
      {dust.shown && <LandingDust key={`dust-${dust.shown}`} onEnd={dust.end} />}
      {spySmoke.shown && <SpySmoke key={`spy-${spySmoke.shown}`} onEnd={spySmoke.end} />}
      {anim && <AbilityIcon key={seq} anim={anim} />}
    </>
  );
};
