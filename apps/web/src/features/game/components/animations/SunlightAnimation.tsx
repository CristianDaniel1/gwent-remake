import { useGameStore } from '../../store/game.store';
import { Sunlight } from './Sunlight';

export const SunlightAnimation = () => {
  const seq = useGameStore((store) => (store.animations?.sunlight ? store.animations.seq : null));
  return seq ? <Sunlight key={seq} /> : null;
};
