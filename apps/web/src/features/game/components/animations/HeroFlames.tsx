import { FlameBorder } from './FlameBorder';
import { HeroEmbers } from './HeroEmbers';
import { HeroSmoke } from './HeroSmoke';

export const HeroFlames = () => (
  <span aria-hidden className="pointer-events-none absolute inset-0 z-20">
    <HeroSmoke />
    <FlameBorder />
    <HeroEmbers />
  </span>
);
