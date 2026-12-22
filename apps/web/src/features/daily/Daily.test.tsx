import { dailyChallenge } from '@gwent/shared';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockOnline } from '@/test/account';
import { useGameStore } from '@/features/game';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { DailyGamePage } from './DailyGamePage';
import { DailyPage } from './DailyPage';
import { useDailyProgressStore } from './store/daily-progress.store';

const TODAY = '2026-11-19';
const initial = useDailyProgressStore.getState();

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${TODAY}T12:00:00Z`) });
});

afterEach(() => {
  vi.useRealTimers();
  useDailyProgressStore.setState(initial, true);
  useGameStore.getState().leave();
});

describe('DailyPage', () => {
  it("shows today's decks, rules and the time left", () => {
    renderWithProviders(<DailyPage />);
    expect(screen.getByText('19 de novembro de 2026')).toBeInTheDocument();
    expect(screen.getByText('Líder: Foltest - Mestre do Cerco')).toBeInTheDocument();
    expect(screen.getByText('Líder: Emhyr var Emreis - a Chama Branca')).toBeInTheDocument();
    expect(screen.getByText('Clima persistente')).toBeInTheDocument();
    expect(screen.getByText('Novo desafio em 12:00:00')).toBeInTheDocument();
    const decks = screen.getByRole('table', { name: 'Comparação dos baralhos' });
    expect(within(decks).getByRole('columnheader', { name: /Você/ })).toBeInTheDocument();
    expect(within(decks).getByRole('row', { name: /^\d+ Unidades \d+$/ })).toBeInTheDocument();
  });

  it("shows the player's attempts, best margin and win streak", () => {
    useDailyProgressStore.setState({
      progress: { date: TODAY, attempts: 3, bestScore: 12 },
      winDates: ['2026-11-17', '2026-11-18', TODAY],
    });
    renderWithProviders(<DailyPage />);
    const stats = screen.getByRole('status');
    expect(within(stats).getByText('3')).toBeInTheDocument();
    expect(within(stats).getByText('+12')).toBeInTheDocument();
    expect(within(stats).getByText('3 dias')).toBeInTheDocument();
  });

  it('ignores the progress of another day', () => {
    useDailyProgressStore.setState({
      progress: { date: '2026-11-18', attempts: 3, bestScore: 12 },
    });
    renderWithProviders(<DailyPage />);
    const stats = screen.getByRole('status');
    expect(within(stats).getByText('0')).toBeInTheDocument();
    expect(within(stats).getAllByText('—')).toHaveLength(2);
  });

  it('explains the reward of an account and that the ranking needs the server', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DailyPage />);
    expect(
      await screen.findByText(
        'Com uma conta, a primeira vitória do dia dá uma carta para a sua coleção.',
      ),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ranking do dia' }));
    const ranking = await screen.findByRole('dialog', { name: 'Ranking do dia' });
    expect(within(ranking).getByText('O ranking precisa do servidor.')).toBeInTheDocument();
  });

  it('shows the position of the player and lists the ranking of the day', async () => {
    const user = userEvent.setup();
    mockOnline();
    apiServer.use(
      http.get(`*/api/daily/${TODAY}/leaderboard`, () =>
        HttpResponse.json({
          date: TODAY,
          entries: [
            { rank: 1, name: 'Ciri', score: 25, isYou: false },
            { rank: 2, name: 'Geralt', score: -2, isYou: true },
          ],
          you: { rank: 2, name: 'Geralt', score: -2, isYou: true },
        }),
      ),
    );
    renderWithProviders(<DailyPage />);
    expect(await within(screen.getByRole('status')).findByText('2º')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ranking do dia' }));
    const ranking = await screen.findByRole('dialog', { name: 'Ranking do dia' });
    const rows = within(ranking).getAllByRole('listitem');
    expect(rows.map((row) => row.textContent)).toEqual(['1ºCiri+25', '2ºGeralt-2']);
  });
});

describe('DailyGamePage', () => {
  it("starts today's match against the normal bot", () => {
    renderWithProviders(<DailyGamePage />);
    const match = useGameStore.getState().match;
    if (match?.mode !== 'local' || match.origin.kind !== 'daily') throw new Error('no daily match');
    const { seed, decks, mutators } = dailyChallenge(TODAY);
    expect(match.origin.setup).toMatchObject({ seed, decks, mutators, difficulty: 'normal' });
  });
});
