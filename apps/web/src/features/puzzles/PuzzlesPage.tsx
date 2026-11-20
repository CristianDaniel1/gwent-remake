import { PUZZLES } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { BackButton } from '@/shared/ui/BackButton';
import { Stage } from '@/shared/ui/Stage';
import { PuzzleListItem } from './components/PuzzleListItem';
import { usePuzzleProgressStore } from './store/puzzle-progress.store';

export const PuzzlesPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const solved = usePuzzleProgressStore((store) => store.solved);

  return (
    <Stage scene="menu">
      <div className="absolute inset-0 flex flex-col items-center gap-[1.2cqw] overflow-y-auto bg-black/80 px-[4cqw] py-[3cqw]">
        <BackButton onClick={() => void navigate('/')} />
        <h1 className="text-[2.4cqw] text-gold">{translate('puzzles.title')}</h1>
        <p className="max-w-[44cqw] text-center text-[1.05cqw] text-[tan]">
          {translate('puzzles.intro')}
        </p>
        <p className="text-[1cqw]">
          {translate('puzzles.progress', { solved: solved.length, total: PUZZLES.length })}
        </p>
        <ul className="flex w-[40cqw] flex-col gap-[0.5cqw]">
          {PUZZLES.map((puzzle) => (
            <PuzzleListItem
              key={puzzle.id}
              puzzle={puzzle}
              solved={solved.includes(puzzle.id)}
              onPlay={() => void navigate(`/puzzles/${puzzle.id}`)}
            />
          ))}
        </ul>
      </div>
    </Stage>
  );
};
