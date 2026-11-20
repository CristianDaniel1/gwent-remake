import { PUZZLES } from '@gwent/engine';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { useGameStore } from '@/features/game';
import { renderWithProviders } from '@/test/render';
import { PuzzleGamePage } from './PuzzleGamePage';
import { PuzzlesPage } from './PuzzlesPage';
import { usePuzzleProgressStore } from './store/puzzle-progress.store';

const initial = usePuzzleProgressStore.getState();
afterEach(() => {
  usePuzzleProgressStore.setState(initial, true);
  useGameStore.getState().leave();
  localStorage.clear();
});

const renderPuzzle = (id: string) =>
  renderWithProviders(<PuzzleGamePage />, {
    route: { path: '/puzzles/:id', entry: `/puzzles/${id}` },
  });

describe('PuzzlesPage', () => {
  it('lists every puzzle with its level', () => {
    renderWithProviders(<PuzzlesPage />);
    const list = screen.getByRole('list');
    expect(within(list).getAllByRole('button')).toHaveLength(PUZZLES.length);
    expect(screen.getByRole('button', { name: 'Céu limpo (Fácil)' })).toBeInTheDocument();
    expect(screen.getByText(`0 de ${PUZZLES.length} resolvidos`)).toBeInTheDocument();
  });

  it('marks the solved puzzles', () => {
    usePuzzleProgressStore.getState().markSolved('clear-skies');
    renderWithProviders(<PuzzlesPage />);
    const solved = screen.getByRole('button', { name: /^Céu limpo/ });
    expect(within(solved).getByText('Resolvido')).toBeInTheDocument();
    expect(screen.getAllByText('Resolvido')).toHaveLength(1);
    expect(screen.getByText(`1 de ${PUZZLES.length} resolvidos`)).toBeInTheDocument();
  });
});

describe('PuzzleGamePage', () => {
  it('starts the puzzle position and shows its goal', () => {
    renderPuzzle('scorch-order');
    const briefing = screen.getByRole('region', { name: 'Objetivo do quebra-cabeça' });
    expect(within(briefing).getByRole('heading', { name: 'A ordem importa' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '2 cartas na mão' })).toBeInTheDocument();
    const match = useGameStore.getState().match;
    expect(match?.mode === 'local' && match.origin).toEqual({
      kind: 'puzzle',
      puzzleId: 'scorch-order',
    });
  });

  it('shows the hint on demand', async () => {
    renderPuzzle('scorch-order');
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar dica' }));
    expect(screen.getByText(/O Queimar destrói as unidades mais fortes/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mostrar dica' })).not.toBeInTheDocument();
  });

  it('starts nothing for an unknown puzzle', () => {
    renderPuzzle('nope');
    expect(useGameStore.getState().match).toBeNull();
  });
});

describe('puzzle progress store', () => {
  it('records each solved puzzle once', () => {
    const { markSolved } = usePuzzleProgressStore.getState();
    markSolved('spy-draw');
    markSolved('spy-draw');
    expect(usePuzzleProgressStore.getState().solved).toEqual(['spy-draw']);
  });
});
