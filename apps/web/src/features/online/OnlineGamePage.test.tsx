import { createGame, projectFor } from '@gwent/engine';
import { act, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TEST_DECKS } from '@/test/decks';
import { useGameStore, useUiStore } from '@/features/game';
import { renderWithProviders } from '@/test/render';
import { OnlineGamePage } from './OnlineGamePage';

const { state } = createGame({
  seed: 4,
  decks: TEST_DECKS,
});

afterEach(() => {
  useGameStore.getState().leave();
  useUiStore.getState().reset();
});

describe('OnlineGamePage', () => {
  it('does not carry an open dialog of the board into the next match', () => {
    useGameStore
      .getState()
      .receiveOnline(
        { you: 'p1', state: projectFor(state, 'p1'), events: [] },
        { opponentName: 'Ciri', send: vi.fn() },
      );
    const { unmount } = renderWithProviders(<OnlineGamePage />);
    act(() => useUiStore.getState().setHelpOpen(true));
    expect(screen.getByRole('dialog', { name: 'Atalhos de teclado' })).toBeInTheDocument();

    unmount();
    expect(useUiStore.getState().helpOpen).toBe(false);
  });
});
