import { PREMADE_DECKS, type DeckList } from '@gwent/engine';
import type { DeckRecord, MatchSummary, Profile } from '@gwent/shared';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { AccountPage } from './AccountPage';
import { ServerDecksModal } from './components/ServerDecksModal';
import { LEGACY_PROFILE_KEY } from './constants/account';
import { HistoryPage } from './HistoryPage';

const PROFILE: Profile = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Ciri',
  username: 'ciri',
  createdAt: '2026-01-01T00:00:00.000Z',
};
const PASSWORD = 'witcher-password';
const deck = PREMADE_DECKS[0] as DeckList;

const unauthorized = () =>
  HttpResponse.json(
    { statusCode: 401, error: 'UNAUTHORIZED', message: 'Sign in to continue' },
    { status: 401 },
  );

const online = () =>
  apiServer.use(http.get('*/api/health', () => HttpResponse.json({ status: 'ok' })));

const signedIn = () => {
  online();
  apiServer.use(http.get('*/api/auth/session', () => HttpResponse.json({ profile: PROFILE })));
};

const signedOut = () => {
  online();
  apiServer.use(http.get('*/api/auth/session', () => HttpResponse.json({})));
};

const fillAccountForm = async () => {
  await userEvent.type(await screen.findByLabelText('Nome de usuário'), 'Ciri');
  await userEvent.type(screen.getByLabelText('Senha'), PASSWORD);
};

afterEach(() => localStorage.clear());

describe('server decks', () => {
  it('explains and keeps working when the server is down', async () => {
    renderWithProviders(<ServerDecksModal current={deck} onLoad={vi.fn()} onClose={vi.fn()} />);
    expect(await screen.findByText(/Servidor offline/)).toBeInTheDocument();
  });

  it('signs in from the decks window when nobody is signed in', async () => {
    signedOut();
    apiServer.use(
      http.post('*/api/auth/login', () => HttpResponse.json(PROFILE)),
      http.get('*/api/profiles/:id/decks', () => HttpResponse.json([])),
    );
    renderWithProviders(<ServerDecksModal current={deck} onLoad={vi.fn()} onClose={vi.fn()} />);
    await fillAccountForm();
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('Conectado como Ciri')).toBeInTheDocument();
  });

  it('saves the current deck and loads a deck from the server', async () => {
    signedIn();
    const saved: DeckRecord[] = [];
    apiServer.use(
      http.get('*/api/profiles/:id/decks', () => HttpResponse.json(saved)),
      http.post('*/api/profiles/:id/decks', async ({ request }) => {
        const body = (await request.json()) as { name: string; deck: DeckList };
        const record = {
          id: '22222222-2222-4222-8222-222222222222',
          ...body,
          updatedAt: '2026-01-01T00:00:00.000Z',
        };
        saved.push(record as DeckRecord);
        return HttpResponse.json(record, { status: 201 });
      }),
    );
    const onLoad = vi.fn();
    renderWithProviders(<ServerDecksModal current={deck} onLoad={onLoad} onClose={vi.fn()} />);

    await userEvent.click(await screen.findByRole('button', { name: 'Salvar baralho atual' }));
    expect(await screen.findByText('Baralho salvo no servidor')).toBeInTheDocument();
    await userEvent.click(await screen.findByRole('button', { name: 'Carregar' }));
    expect(onLoad).toHaveBeenCalledWith(deck);
  });
});

describe('account', () => {
  it('creates an account that keeps the profile this browser had before accounts', async () => {
    signedOut();
    localStorage.setItem(
      LEGACY_PROFILE_KEY,
      JSON.stringify({ state: { profile: { id: PROFILE.id, name: 'Ciri' } }, version: 1 }),
    );
    let sent: unknown;
    apiServer.use(
      http.post('*/api/auth/register', async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(PROFILE, { status: 201 });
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
    expect(sent).toEqual({ username: 'Ciri', password: PASSWORD, claimProfileId: PROFILE.id });
    expect(localStorage.getItem(LEGACY_PROFILE_KEY)).toBeNull();
  });

  it('tells when the username is taken', async () => {
    signedOut();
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
    signedOut();
    apiServer.use(http.post('*/api/auth/login', unauthorized));
    renderWithProviders(<AccountPage />);
    await fillAccountForm();
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Nome de usuário ou senha incorretos.',
    );
  });

  it('signs out', async () => {
    signedIn();
    apiServer.use(http.post('*/api/auth/logout', () => new HttpResponse(null, { status: 204 })));
    renderWithProviders(<AccountPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sair da conta' }));
    expect(await screen.findByLabelText('Nome de usuário')).toBeInTheDocument();
  });
});

describe('HistoryPage', () => {
  it("lists the matches with opponent, result and round scores from the profile's side", async () => {
    signedIn();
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
    signedIn();
    apiServer.use(http.get('*/api/profiles/:id/matches', () => HttpResponse.json([])));
    const { container } = renderWithProviders(<HistoryPage />);
    const input = container.querySelector<HTMLInputElement>('input[type=file]');
    if (!input) throw new Error('no file input');
    await userEvent.upload(input, new File(['{}'], 'replay.json', { type: 'application/json' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Esse arquivo não é um replay válido.',
    );
  });

  it('goes back to the sign-in form when the session is over (401)', async () => {
    signedIn();
    apiServer.use(http.get('*/api/profiles/:id/matches', unauthorized));
    renderWithProviders(<HistoryPage />);
    expect(await screen.findByLabelText('Nome de usuário')).toBeInTheDocument();
  });
});
