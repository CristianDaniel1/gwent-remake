import type { AiDifficulty } from '@gwent/engine';
import { Skull } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { MAX_DIFFICULTY_SKULLS } from '../constants/campaign';
import { DIFFICULTY_SKULLS } from '../data/campaign';

interface DifficultySkullsProps {
  difficulty: AiDifficulty;
}

export const DifficultySkulls = ({ difficulty }: DifficultySkullsProps) => (
  <span aria-hidden className="flex gap-[0.2cqw]">
    {Array.from({ length: MAX_DIFFICULTY_SKULLS }, (_, index) => (
      <Skull
        key={index}
        className={cn(
          'size-[1.3cqw]',
          index < DIFFICULTY_SKULLS[difficulty] ? 'text-gold-light' : 'text-white/15',
        )}
      />
    ))}
  </span>
);
