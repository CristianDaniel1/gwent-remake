import type { PlayerStats } from '@gwent/shared';
import { screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mockSignedIn, mockSignedOut, TEST_PROFILE, unauthorized } from '@/test/account';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { AccountPage } from './AccountPage';

const PASSWORD = 'witcher-password';
const STATS: PlayerStats = {
  matches: 4,
  wins: 3,
  losses: 1,
  draws: 0,
  factions: {
    realms: { played: 4, wins: 3 },
    nilfgaard: { played: 0, wins: 0 },
    monsters: { played: 0, wins: 0 },
    scoiatael: { played: 0, wins: 0 },
    skellige: { played: 0, wins: 0 },
  },
  topCards: [],
  averageRounds: 2.5,
  averageCardsPlayed: 9,
};
const LEGACY_PROFILE_KEY = 'gwent:profile';

const fillAccountForm = async (user: UserEvent) => {
  await user.type(await screen.findByLabelText('Nome de usuário'), 'Ciri');
  await user.type(screen.getByLabelText('Senha'), PASSWORD);
};

describe('account', () => {
  it('creates an account that keeps the profile this browser had before accounts', async () => {
    const user = userEvent.setup();
    mockSignedOut();
    localStorage.setItem(
      LEGACY_PROFILE_KEY,
      JSON.stringify({ state: { profile: { id: TEST_PROFILE.id, name: 'Ciri' } }, version: 1 }),
    );
    let sent: unknown;
    apiServer.use(
      http.post('*/api/auth/register', async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(TEST_PROFILE, { status: 201 });
      }),
    );
    renderWithProviders(<AccountPage />);
    await user.click(await screen.findByRole('button', { name: 'Ainda não tem conta? Criar uma' }));
    await fillAccountForm(user);
    expect(screen.getByText(/Não há como recuperar a senha/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));

    expect(await screen.findByRole('heading', { name: 'Ciri' })).toBeInTheDocument();
    expect(sent).toEqual({ username: 'Ciri', password: PASSWORD, claimProfileId: TEST_PROFILE.id });
    expect(localStorage.getItem(LEGACY_PROFILE_KEY)).toBeNull();
  });

  it('tells when the username is taken', async () => {
    const user = userEvent.setup();
    mockSignedOut();
    apiServer.use(
      http.post('*/api/auth/register', () =>
        HttpResponse.json(
          { statusCode: 409, error: 'CONFLICT', message: 'Username already taken' },
          { status: 409 },
        ),
      ),
    );
    renderWithProviders(<AccountPage />);
    await user.click(await screen.findByRole('button', { name: 'Ainda não tem conta? Criar uma' }));
    await fillAccountForm(user);
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Esse nome de usuário já existe.');
  });

  it('tells when the username or the password is wrong', async () => {
    const user = userEvent.setup();
    mockSignedOut();
    apiServer.use(http.post('*/api/auth/login', unauthorized));
    renderWithProviders(<AccountPage />);
    await fillAccountForm(user);
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Nome de usuário ou senha incorretos.',
    );
  });

  it('signs out', async () => {
    const user = userEvent.setup();
    mockSignedIn();
    apiServer.use(http.post('*/api/auth/logout', () => new HttpResponse(null, { status: 204 })));
    renderWithProviders(<AccountPage />);
    await user.click(await screen.findByRole('button', { name: 'Sair da conta' }));
    expect(await screen.findByLabelText('Nome de usuário')).toBeInTheDocument();
  });

  it("forgets the account's data in this browser when signing out", async () => {
    const user = userEvent.setup();
    mockSignedIn();
    apiServer.use(
      http.get('*/api/profiles/:id/stats', () => HttpResponse.json(STATS)),
      http.post('*/api/auth/logout', () => new HttpResponse(null, { status: 204 })),
    );
    const { queryClient } = renderWithProviders(<AccountPage />);
    const accountData = () => queryClient.getQueryCache().findAll({ queryKey: ['account'] });
    expect(await screen.findByText('75%')).toBeInTheDocument();
    expect(accountData().length).toBeGreaterThan(0);

    await user.click(await screen.findByRole('button', { name: 'Sair da conta' }));
    await screen.findByLabelText('Nome de usuário');
    expect(accountData()).toEqual([]);
  });
});
