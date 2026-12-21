import { findCardDef } from '@gwent/engine';
import { useCardText } from '@/shared/i18n/useCardText';
import { cn } from '@/shared/lib/cn';
import { GameCard } from '@/shared/ui/GameCard';

interface DuelLeaderProps {
  leaderId: number;
  isOpponent?: boolean;
}

export const DuelLeader = ({ leaderId, isOpponent }: DuelLeaderProps) => {
  const cardText = useCardText();
  const leader = findCardDef(leaderId);
  if (!leader) return null;
  return (
    <div
      className={cn(
        'h-[25.5cqw] w-[13.5cqw] shrink-0 drop-shadow-[0_0.5cqw_1.2cqw_rgba(0,0,0,0.9)] upright:h-[13.2cqw] upright:w-[7cqw]',
        isOpponent ? 'rotate-2' : '-rotate-2',
      )}
    >
      <GameCard def={leader} size="fill" label={cardText(leader).name} />
    </div>
  );
};
