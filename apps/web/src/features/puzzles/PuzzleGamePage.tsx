import { findPuzzle, puzzleOutcome, type Puzzle } from '@gwent/engine';
import { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { Board, useBotTurn, useGameSounds, useGameStore, useUiStore } from '@/features/game';
import { PuzzleBriefing } from './components/PuzzleBriefing';
import { nextPuzzleId } from './lib/progress';
import { puzzleText } from './lib/puzzle-text';
import { usePuzzleProgressStore } from './store/puzzle-progress.store';

export const PuzzleGamePage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const { id = '' } = useParams();
  const puzzle = findPuzzle(id);
  const match = useGameStore((store) => store.match);
  const startPuzzle = useGameStore((store) => store.startPuzzle);
  const leave = useGameStore((store) => store.leave);
  const resetUi = useUiStore((store) => store.reset);
  const markSolved = usePuzzleProgressStore((store) => store.markSolved);
  useBotTurn();
  useGameSounds();

  const start = useCallback(
    (chosen: Puzzle) => {
      resetUi();
      startPuzzle(chosen);
    },
    [resetUi, startPuzzle],
  );

  useEffect(() => {
    if (!puzzle) {
      void navigate('/puzzles', { replace: true });
      return;
    }
    start(puzzle);
    return () => {
      leave();
      resetUi();
    };
  }, [puzzle, start, navigate, leave, resetUi]);

  const isPlaying =
    match?.mode === 'local' && match.origin.kind === 'puzzle' && match.origin.puzzleId === id;
  const current = isPlaying ? match : null;
  const outcome = current && puzzleOutcome(current.state);
  useEffect(() => {
    if (outcome === 'solved' && puzzle) markSolved(puzzle.id);
  }, [outcome, puzzle, markSolved]);

  if (!puzzle || !current) return null;

  const next = nextPuzzleId(puzzle.id);
  const goNext = outcome === 'solved' && next;

  return (
    <Board
      match={current}
      onPlayAgain={() => (goNext ? void navigate(`/puzzles/${next}`) : start(puzzle))}
      onExit={() => void navigate('/puzzles')}
      playAgainLabel={translate(goNext ? 'puzzles.next' : 'puzzles.retry')}
      menuLabel={translate('puzzles.backToList')}
      endNote={translate(outcome === 'solved' ? 'puzzles.solvedNote' : 'puzzles.failedNote')}
      overlay={<PuzzleBriefing text={puzzleText(translate, puzzle.id)} />}
    />
  );
};
