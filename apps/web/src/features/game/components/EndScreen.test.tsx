import { createGame } from '@gwent/engine';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TEST_DECKS } from '@/test/decks';
import { renderWithProviders } from '@/test/render';
import type { ReadOnlyMatch } from '../interfaces/match';
import { EndScreen } from './EndScreen';

const { state } = createGame({
  seed: 1,
  decks: TEST_DECKS,
});
const match: ReadOnlyMatch = {
  mode: 'replay',
  state: { ...state, phase: 'gameOver', result: 'p1' },
  human: 'p1',
  opponent: 'p2',
  humanName: 'Ciri',
  opponentName: 'Geralt',
};

describe('EndScreen', () => {
  it('takes the focus, so the keyboard goes straight to its actions', async () => {
    const user = userEvent.setup();
    const onPlayAgain = vi.fn();
    renderWithProviders(
      <EndScreen
        match={match}
        opponentName="Geralt"
        note={null}
        playAgainLabel="Jogar de novo"
        menuLabel="Menu principal"
        onPlayAgain={onPlayAgain}
        onMenu={vi.fn()}
      />,
    );
    expect(screen.getByRole('dialog')).toHaveFocus();

    await user.tab();
    await user.keyboard('{Enter}');
    expect(onPlayAgain).toHaveBeenCalledOnce();
  });
});
