import type { DeckList } from '@gwent/engine';
import type { DeckRecord } from '@gwent/shared';
import { screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TEST_DECKS } from '@/test/decks';
import { mockSignedIn, mockSignedOut, TEST_PROFILE } from '@/test/account';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { ServerDecksModal } from './ServerDecksModal';

const PASSWORD = 'witcher-password';
const deck = TEST_DECKS.p1;

const fillAccountForm = async (user: UserEvent) => {
  await user.type(await screen.findByLabelText('Nome de usuário'), 'Ciri');
  await user.type(screen.getByLabelText('Senha'), PASSWORD);
};

describe('server decks', () => {
  it('explains and keeps working when the server is down', async () => {
    renderWithProviders(<ServerDecksModal current={deck} onLoad={vi.fn()} onClose={vi.fn()} />);
    expect(await screen.findByText(/Servidor offline/)).toBeInTheDocument();
  });

  it('signs in from the decks window when nobody is signed in', async () => {
    const user = userEvent.setup();
    mockSignedOut();
    apiServer.use(
      http.post('*/api/auth/login', () => HttpResponse.json(TEST_PROFILE)),
      http.get('*/api/profiles/:id/decks', () => HttpResponse.json([])),
    );
    renderWithProviders(<ServerDecksModal current={deck} onLoad={vi.fn()} onClose={vi.fn()} />);
    await fillAccountForm(user);
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('Conectado como Ciri')).toBeInTheDocument();
  });

  it('saves the current deck and loads a deck from the server', async () => {
    const user = userEvent.setup();
    mockSignedIn();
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

    await user.click(await screen.findByRole('button', { name: 'Salvar baralho atual' }));
    expect(await screen.findByText('Baralho salvo no servidor')).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Carregar' }));
    expect(onLoad).toHaveBeenCalledWith(deck);
  });

  it('tells when the saved decks cannot be read', async () => {
    mockSignedIn();
    apiServer.use(http.get('*/api/profiles/:id/decks', () => HttpResponse.error()));
    renderWithProviders(<ServerDecksModal current={deck} onLoad={vi.fn()} onClose={vi.fn()} />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('tells when a deck cannot be deleted and keeps it in the list', async () => {
    const user = userEvent.setup();
    mockSignedIn();
    const record: DeckRecord = {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Meu baralho',
      deck,
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    apiServer.use(
      http.get('*/api/profiles/:id/decks', () => HttpResponse.json([record])),
      http.delete('*/api/profiles/:id/decks/:deckId', () => HttpResponse.error()),
    );
    renderWithProviders(<ServerDecksModal current={deck} onLoad={vi.fn()} onClose={vi.fn()} />);

    await user.click(await screen.findByRole('button', { name: 'Excluir: Meu baralho' }));
    await user.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Excluir "Meu baralho"?')).toBeInTheDocument();
  });
});
