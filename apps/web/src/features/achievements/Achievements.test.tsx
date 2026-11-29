import type { AchievementStatus, PlayerStats } from '@gwent/shared';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { AchievementsPage } from './AchievementsPage';

const PROFILE = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Ciri',
  username: 'ciri',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const ACHIEVEMENTS: AchievementStatus[] = [
  { id: 'first-win', progress: 1, goal: 1, unlockedAt: '2026-11-22T10:00:00.000Z' },
  { id: 'realms-veteran', progress: 2, goal: 5 },
];

const STATS: PlayerStats = {
  matches: 3,
  wins: 2,
  losses: 1,
  draws: 0,
  factions: {
    realms: { played: 3, wins: 2 },
    nilfgaard: { played: 0, wins: 0 },
    monsters: { played: 0, wins: 0 },
    scoiatael: { played: 0, wins: 0 },
    skellige: { played: 0, wins: 0 },
  },
  topCards: [[27, 4]],
  averageRounds: 2.5,
  averageCardsPlayed: 9,
};

const online = (signedIn: boolean) =>
  apiServer.use(
    http.get('*/api/health', () => HttpResponse.json({ status: 'ok' })),
    http.get('*/api/auth/session', () => HttpResponse.json(signedIn ? { profile: PROFILE } : {})),
    http.get('*/api/profiles/:id/achievements', () => HttpResponse.json(ACHIEVEMENTS)),
    http.get('*/api/profiles/:id/stats', () => HttpResponse.json(STATS)),
  );

describe('AchievementsPage', () => {
  it('lists the unlocked achievements and the progress of the others', async () => {
    online(true);
    renderWithProviders(<AchievementsPage />);
    expect(await screen.findByText('1 de 2 conquistas')).toBeInTheDocument();
    const firstWin = screen.getByRole('listitem', { name: 'Primeira vitória' });
    expect(within(firstWin).getByText('Obtida')).toBeInTheDocument();
    const veteran = screen.getByRole('listitem', { name: 'Veterano do Norte' });
    expect(within(veteran).getByText('2/5')).toBeInTheDocument();
    expect(within(veteran).getByText(/Recompensa: Foltest/)).toBeInTheDocument();
  });

  it('groups the achievements and filters the unlocked ones', async () => {
    online(true);
    renderWithProviders(<AchievementsPage />);
    expect(await screen.findByRole('region', { name: 'Gerais' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Reinos do Norte' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /^Obtidas/ }));
    expect(screen.getByRole('listitem', { name: 'Primeira vitória' })).toBeInTheDocument();
    expect(screen.queryByRole('listitem', { name: 'Veterano do Norte' })).not.toBeInTheDocument();
  });

  it('shows the statistics in their tab', async () => {
    online(true);
    renderWithProviders(<AchievementsPage />);
    await userEvent.click(await screen.findByRole('tab', { name: 'Estatísticas' }));
    const overview = await screen.findByLabelText('Resumo das partidas');
    expect(overview).toHaveTextContent('Partidas3');
    expect(overview).toHaveTextContent('Aproveitamento67%');
    const factions = screen.getByRole('table');
    expect(within(factions).getByRole('row', { name: /Reinos do Norte 3 2 67%/ })).toBeVisible();
    expect(screen.getByRole('region', { name: 'Cartas mais jogadas' })).toHaveTextContent(
      '4 vezes',
    );
  });

  it('asks to sign in without an account', async () => {
    online(false);
    renderWithProviders(<AchievementsPage />);
    expect(
      await screen.findByText('Crie uma conta ou entre para ter conquistas e estatísticas.'),
    ).toBeInTheDocument();
  });
});
