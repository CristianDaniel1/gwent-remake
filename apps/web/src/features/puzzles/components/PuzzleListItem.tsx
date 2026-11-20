import type { Puzzle } from '@gwent/engine';
import { CircleCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { PUZZLE_LEVEL_STYLES } from '../constants/puzzles';
import { puzzleText } from '../lib/puzzle-text';

interface PuzzleListItemProps {
  puzzle: Puzzle;
  solved: boolean;
  onPlay: () => void;
}

export const PuzzleListItem = ({ puzzle, solved, onPlay }: PuzzleListItemProps) => {
  const { t: translate } = useTranslation();
  const { title } = puzzleText(translate, puzzle.id);
  const level = translate(`puzzles.level.${puzzle.level}`);

  return (
    <li>
      <button
        type="button"
        onClick={onPlay}
        aria-label={translate('puzzles.play', { title, level })}
        className="flex w-full cursor-pointer items-center justify-between gap-[1cqw] rounded border border-gold/30 bg-ink/70 px-[1cqw] py-[0.6cqw] text-left hover:border-gold hover:bg-gold/10 focus-visible:border-gold"
      >
        <span className="flex flex-col">
          <span className="text-[1.25cqw] text-gold-light">{title}</span>
          <span className={cn('text-[0.9cqw]', PUZZLE_LEVEL_STYLES[puzzle.level])}>{level}</span>
        </span>
        {solved && (
          <span className="flex items-center gap-[0.3cqw] text-[0.95cqw] text-lime-300">
            <CircleCheck aria-hidden className="size-[1.2cqw]" />
            {translate('puzzles.solved')}
          </span>
        )}
      </button>
    </li>
  );
};
