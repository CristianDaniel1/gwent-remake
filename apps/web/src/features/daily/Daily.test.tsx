import { dailyChallenge } from '@gwent/shared';
import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
  localStorage.clear();
});

describe('DailyPage', () => {
  it("shows today's decks and rules", () => {
    renderWithProviders(<DailyPage />);
    expect(screen.getByText('19 de novembro de 2026')).toBeInTheDocument();
    expect(screen.getByText('Líder: Foltest - Mestre do Cerco')).toBeInTheDocument();
    expect(screen.getByText('Líder: Emhyr var Emreis - a Chama Branca')).toBeInTheDocument();
    expect(screen.getByText(/^Regras: Clima persistente/)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Nenhuma tentativa hoje · Ainda sem vitória hoje',
    );
  });

  it("shows the player's attempts and best margin of today", () => {
    useDailyProgressStore.setState({ progress: { date: TODAY, attempts: 3, bestScore: 12 } });
    renderWithProviders(<DailyPage />);
    expect(screen.getByRole('status')).toHaveTextContent('3 tentativas hoje · Melhor margem: +12');
  });

  it('ignores the progress of another day', () => {
    useDailyProgressStore.setState({
      progress: { date: '2026-11-18', attempts: 3, bestScore: 12 },
    });
    renderWithProviders(<DailyPage />);
    expect(screen.getByRole('status')).toHaveTextContent('Nenhuma tentativa hoje');
  });

  it('explains that the ranking needs the server', async () => {
    renderWithProviders(<DailyPage />);
    expect(await screen.findByText('O ranking precisa do servidor.')).toBeInTheDocument();
  });

  it('lists the ranking of the day from the server', async () => {
    apiServer.use(
      http.get('*/api/health', () => HttpResponse.json({ status: 'ok' })),
      http.get(`*/api/daily/${TODAY}/leaderboard`, () =>
        HttpResponse.json({
          date: TODAY,
          entries: [
            { rank: 1, name: 'Ciri', score: 25, isYou: false },
            { rank: 2, name: 'Geralt', score: -2, isYou: false },
          ],
        }),
      ),
    );
    renderWithProviders(<DailyPage />);
    const ranking = await screen.findByRole('list');
    const rows = within(ranking).getAllByRole('listitem');
    expect(rows.map((row) => row.textContent)).toEqual(['1º Ciri+25', '2º Geralt-2']);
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
