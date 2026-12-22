import type { Tournament } from '@gwent/shared';
import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { unauthorized } from '@/test/account';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { TOURNAMENT_QUERY_KEYS } from './constants/tournaments';
import { TournamentPage } from './TournamentPage';

const HOST = { id: '11111111-1111-4111-8111-111111111111', name: 'Vesemir' };
const FRIEND = { id: '22222222-2222-4222-8222-222222222222', name: 'Lambert' };
const MATCH_ID = '44444444-4444-4444-8444-444444444444';

const account = (player: typeof HOST) => ({
  ...player,
  username: player.name.toLowerCase(),
  createdAt: '2026-01-01T00:00:00.000Z',
});

const RUNNING: Tournament = {
  code: 'CUP23',
  name: 'Copa de Kaer Morhen',
  hostId: HOST.id,
  slots: 4,
  mutators: [],
  cardMode: 'free',
  status: 'running',
  players: [HOST, FRIEND],
  matches: [
    {
      id: MATCH_ID,
      round: 1,
      slot: 0,
      status: 'ready',
      playerA: HOST,
      playerB: FRIEND,
      readyAt: '2026-11-22T12:00:00.000Z',
      arrived: { a: false, b: false },
    },
  ],
  createdAt: '2026-11-22T11:00:00.000Z',
};

const online = (signedInAs: typeof HOST | null, tournament: Tournament) => {
  const walkovers: unknown[] = [];
  apiServer.use(
    http.get('*/api/health', () => HttpResponse.json({ status: 'ok' })),
    http.get('*/api/auth/session', () =>
      HttpResponse.json(signedInAs ? { profile: account(signedInAs) } : {}),
    ),
    http.get('*/api/tournaments/:code', () => HttpResponse.json(tournament)),
    http.post('*/api/tournaments/:code/matches/:matchId/walkover', async ({ request }) => {
      walkovers.push(await request.json());
      return HttpResponse.json({
        ...tournament,
        status: 'finished',
        winnerId: FRIEND.id,
        matches: [{ ...tournament.matches[0], status: 'finished', winnerId: FRIEND.id }],
      });
    }),
  );
  return walkovers;
};

const renderPage = () =>
  renderWithProviders(<TournamentPage />, {
    route: { path: '/tournaments/:code', entry: '/tournaments/CUP23' },
  });

describe('TournamentPage', () => {
  it('shows the bracket and the match the player has to play', async () => {
    online(FRIEND, RUNNING);
    renderPage();
    expect(
      await screen.findByRole('heading', { name: 'Copa de Kaer Morhen', level: 1 }),
    ).toBeInTheDocument();
    const final = screen.getByRole('region', { name: 'Final' });
    expect(within(final).getByRole('listitem', { name: 'Vesemir contra Lambert' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Sua partida: contra Vesemir' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Jogar a partida' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: /W\.O\. para/ })).not.toBeInTheDocument();
  });

  it('lets the host give a walkover and shows the champion', async () => {
    const walkovers = online(HOST, RUNNING);
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'W.O. para Lambert' }));
    expect(await screen.findByText('Campeão: Lambert')).toBeInTheDocument();
    expect(walkovers).toEqual([{ winnerId: FRIEND.id }]);
  });

  it('tells when the walkover of an absent opponent cannot be claimed', async () => {
    const [match] = RUNNING.matches;
    if (!match) throw new Error('no match');
    online(FRIEND, { ...RUNNING, matches: [{ ...match, arrived: { a: false, b: true } }] });
    apiServer.use(
      http.post('*/api/tournaments/:code/matches/:matchId/claim', () => HttpResponse.error()),
    );
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: 'O oponente não veio: ganhar por W.O.' }),
    );
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('goes back to the sign-in form when the session is over (401)', async () => {
    online(FRIEND, { ...RUNNING, status: 'open', players: [HOST], matches: [] });
    apiServer.use(http.post('*/api/tournaments/:code/players', unauthorized));
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Participar' }));
    expect(await screen.findByLabelText('Nome de usuário')).toBeInTheDocument();
  });

  it('offers to take part in an open tournament', async () => {
    online(FRIEND, { ...RUNNING, status: 'open', players: [HOST], matches: [] });
    renderPage();
    expect(await screen.findByRole('button', { name: 'Participar' })).toBeEnabled();
    expect(screen.getByRole('listitem', { name: 'Vesemir (anfitrião)' })).toBeInTheDocument();
  });

  it('tells when the tournament does not exist', async () => {
    online(FRIEND, RUNNING);
    apiServer.use(
      http.get('*/api/tournaments/:code', () =>
        HttpResponse.json(
          { statusCode: 404, error: 'NOT_FOUND', message: 'Tournament not found' },
          { status: 404 },
        ),
      ),
    );
    renderPage();
    expect(await screen.findByText('Torneio não encontrado.')).toBeInTheDocument();
  });

  it('tells a server failure apart from a tournament that does not exist', async () => {
    online(FRIEND, RUNNING);
    apiServer.use(http.get('*/api/tournaments/:code', () => HttpResponse.error()));
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível falar com o servidor.',
    );
  });

  it('keeps the bracket on screen when a refresh fails', async () => {
    online(FRIEND, RUNNING);
    const { queryClient } = renderPage();
    await screen.findByRole('heading', { name: 'Copa de Kaer Morhen' });

    apiServer.use(http.get('*/api/tournaments/:code', () => HttpResponse.error()));
    const queryKey = TOURNAMENT_QUERY_KEYS.tournament(RUNNING.code);
    await act(() => queryClient.refetchQueries({ queryKey }));
    expect(queryClient.getQueryState(queryKey)?.status).toBe('error');
    expect(screen.getByRole('heading', { name: 'Copa de Kaer Morhen' })).toBeInTheDocument();
  });
});
