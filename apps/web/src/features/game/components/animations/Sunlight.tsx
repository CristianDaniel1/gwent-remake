import { box } from '../../lib/layout';
import { useBoardLayout } from '../../hooks/useBoardLayout';

export const Sunlight = () => {
  const { areas } = useBoardLayout();
  return (
    <div
      aria-hidden
      style={box(areas.sunlight)}
      className="pointer-events-none z-20 animate-sun-glow motion-reduce:hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_90%_at_30%_0%,rgba(255,214,120,0.65),rgba(240,160,50,0.28)_45%,transparent_75%)]" />
      <div className="absolute inset-0 sun-rays" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_9cqw_at_30%_0%,rgba(255,250,225,0.9),rgba(255,220,130,0.5)_40%,transparent)]" />
    </div>
  );
};
