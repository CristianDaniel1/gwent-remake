import { REPLAY_FILE_VERSION, type ReplayFile } from '@gwent/shared';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TEST_DECKS } from '@/test/decks';
import { playBotMatch } from '@/test/match';
import { renderWithProviders } from '@/test/render';
import { parseReplayFile } from '@/shared/lib/replay-file';
import { ReplayPage } from './ReplayPage';

const replayFile = (seed: number): ReplayFile => ({
  version: REPLAY_FILE_VERSION,
  seed,
  decks: TEST_DECKS,
  actions: playBotMatch({ seed, decks: TEST_DECKS }).actions,
  side: 'p1',
  names: { p1: 'Geralt', p2: '' },
});

const renderReplay = (state: unknown) =>
  renderWithProviders(<ReplayPage />, {
    route: { path: '/replay/:id', entry: { pathname: '/replay/local', state } },
  });

describe('ReplayPage', () => {
  it('starts at the beginning and steps through the moves with captions', async () => {
    const user = userEvent.setup();
    const replay = replayFile(8);
    renderReplay(replay);
    const total = replay.actions.length;
    expect(screen.getByText(`Jogada 0/${total}`)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Geralt' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Computador' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Próxima jogada' }));
    expect(screen.getByText(`Jogada 1/${total}`)).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent(/Geralt|Computador/);
    expect(screen.getByText(/^O bot faria: /)).toBeInTheDocument();
  });

  it('jumps to the end and shows the result', async () => {
    const user = userEvent.setup();
    const replay = replayFile(8);
    renderReplay(replay);
    await user.click(screen.getByRole('button', { name: 'Fim' }));
    expect(
      screen.getByText(`Jogada ${replay.actions.length}/${replay.actions.length}`),
    ).toBeInTheDocument();
    expect(screen.getByText(/Vitória de (Geralt|Computador)|Empate/)).toBeInTheDocument();
  });

  it('swaps the side shown at the bottom', async () => {
    const user = userEvent.setup();
    renderReplay(replayFile(8));
    const panels = () => screen.getAllByRole('region', { name: /Geralt|Computador/ });
    expect(panels().map((panel) => panel.getAttribute('aria-label'))).toEqual([
      'Computador',
      'Geralt',
    ]);
    await user.click(screen.getByRole('button', { name: 'Ver do lado de Computador' }));
    expect(panels().map((panel) => panel.getAttribute('aria-label'))).toEqual([
      'Geralt',
      'Computador',
    ]);
  });

  it('explains when there is no replay to show', () => {
    renderReplay(null);
    expect(screen.getByText('Replay não encontrado.')).toBeInTheDocument();
  });
});

describe('parseReplayFile', () => {
  it('round-trips an exported replay and rejects anything else', () => {
    const replay = replayFile(8);
    expect(parseReplayFile(JSON.stringify(replay))).toEqual(replay);
    expect(parseReplayFile('not json')).toBeNull();
    expect(parseReplayFile(JSON.stringify({ ...replay, version: 99 }))).toBeNull();
  });
});
