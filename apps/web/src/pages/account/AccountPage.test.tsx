import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { mockSignedIn, mockSignedOut, TEST_PROFILE, unauthorized } from '@/test/account';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { AccountPage } from './AccountPage';

const PASSWORD = 'witcher-password';
/** Storage key of the profile from before accounts, as older versions saved it. */
const LEGACY_PROFILE_KEY = 'gwent:profile';

const fillAccountForm = async () => {
  await userEvent.type(await screen.findByLabelText('Nome de usuário'), 'Ciri');
  await userEvent.type(screen.getByLabelText('Senha'), PASSWORD);
};

afterEach(() => localStorage.clear());

describe('account', () => {
  it('creates an account that keeps the profile this browser had before accounts', async () => {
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
    await userEvent.click(
      await screen.findByRole('button', { name: 'Ainda não tem conta? Criar uma' }),
    );
    await fillAccountForm();
    expect(screen.getByText(/Não há como recuperar a senha/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

    expect(await screen.findByRole('heading', { name: 'Ciri' })).toBeInTheDocument();
    expect(sent).toEqual({ username: 'Ciri', password: PASSWORD, claimProfileId: TEST_PROFILE.id });
    expect(localStorage.getItem(LEGACY_PROFILE_KEY)).toBeNull();
  });

  it('tells when the username is taken', async () => {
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
    await userEvent.click(
      await screen.findByRole('button', { name: 'Ainda não tem conta? Criar uma' }),
    );
    await fillAccountForm();
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Esse nome de usuário já existe.');
  });

  it('tells when the username or the password is wrong', async () => {
    mockSignedOut();
    apiServer.use(http.post('*/api/auth/login', unauthorized));
    renderWithProviders(<AccountPage />);
    await fillAccountForm();
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Nome de usuário ou senha incorretos.',
    );
  });

  it('signs out', async () => {
    mockSignedIn();
    apiServer.use(http.post('*/api/auth/logout', () => new HttpResponse(null, { status: 204 })));
    renderWithProviders(<AccountPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sair da conta' }));
    expect(await screen.findByLabelText('Nome de usuário')).toBeInTheDocument();
  });

  it("forgets the account's data in this browser when signing out", async () => {
    mockSignedIn();
    apiServer.use(
      http.get('*/api/profiles/:id/stats', () =>
        HttpResponse.json({ matches: 4, wins: 3, factions: {}, topCards: [], averages: {} }),
      ),
      http.post('*/api/auth/logout', () => new HttpResponse(null, { status: 204 })),
    );
    const { queryClient } = renderWithProviders(<AccountPage />);
    const accountData = () => queryClient.getQueryCache().findAll({ queryKey: ['account'] });
    await waitFor(() => expect(accountData().length).toBeGreaterThan(0));

    await userEvent.click(await screen.findByRole('button', { name: 'Sair da conta' }));
    await screen.findByLabelText('Nome de usuário');
    expect(accountData()).toEqual([]);
  });
});
