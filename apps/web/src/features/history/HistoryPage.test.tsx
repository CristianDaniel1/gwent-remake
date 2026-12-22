import type { MatchSummary } from '@gwent/shared';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mockSignedIn, unauthorized } from '@/test/account';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { HistoryPage } from './HistoryPage';

describe('HistoryPage', () => {
  it("lists the matches with opponent, result and round scores from the profile's side", async () => {
    mockSignedIn();
    const match: MatchSummary = {
      id: '33333333-3333-4333-8333-333333333333',
      mode: 'online',
      side: 'p2',
      faction: 'realms',
      opponent: 'monsters',
      opponentName: 'Ciri',
      mutators: [],
      result: 'win',
      rounds: [
        { round: 1, winner: 'p2', scores: { p1: 40, p2: 50 } },
        { round: 2, winner: 'p2', scores: { p1: 20, p2: 30 } },
      ],
      createdAt: '2026-01-01T12:00:00.000Z',
    };
    apiServer.use(http.get('*/api/profiles/:id/matches', () => HttpResponse.json([match])));
    renderWithProviders(<HistoryPage />);
    expect(await screen.findByText('Vitória')).toBeInTheDocument();
    expect(screen.getByText('Reinos do Norte')).toBeInTheDocument();
    expect(screen.getByText('Monstros')).toBeInTheDocument();
    expect(screen.getAllByText('Ciri').length).toBeGreaterThan(0);
    const rounds = screen.getByRole('list', { name: 'Placar das rodadas' });
    expect(
      within(rounds)
        .getAllByRole('listitem')
        .map((round) => round.textContent),
    ).toEqual(['50–40', '30–20']);
    expect(screen.getByRole('button', { name: /Assistir replay de/ })).toBeInTheDocument();
  });

  it('shows an error when the opened replay file is invalid', async () => {
    const user = userEvent.setup();
    mockSignedIn();
    apiServer.use(http.get('*/api/profiles/:id/matches', () => HttpResponse.json([])));
    const { container } = renderWithProviders(<HistoryPage />);
    const input = container.querySelector<HTMLInputElement>('input[type=file]');
    if (!input) throw new Error('no file input');
    await user.upload(input, new File(['{}'], 'replay.json', { type: 'application/json' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Esse arquivo não é um replay válido.',
    );
  });

  it('goes back to the sign-in form when the session is over (401)', async () => {
    mockSignedIn();
    apiServer.use(http.get('*/api/profiles/:id/matches', unauthorized));
    renderWithProviders(<HistoryPage />);
    expect(await screen.findByLabelText('Nome de usuário')).toBeInTheDocument();
  });
});
