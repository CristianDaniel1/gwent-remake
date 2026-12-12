import { PREMADE_DECKS, type DeckList } from '@gwent/engine';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { useOnlineStore } from '../store/online.store';
import { JoinPanel } from './JoinPanel';
import { RoomCodePanel } from './RoomCodePanel';

const DECK = PREMADE_DECKS[0] as DeckList;
const initial = useOnlineStore.getState();
afterEach(() => useOnlineStore.setState(initial, true));

/**
 * Renders the join panel with spied room actions.
 *
 * @returns The spies of the create room and quick match actions.
 */
const renderPanel = () => {
  const createRoom = vi.fn<typeof initial.createRoom>().mockResolvedValue();
  const quickMatch = vi.fn<typeof initial.quickMatch>().mockResolvedValue();
  useOnlineStore.setState({ createRoom, quickMatch });
  renderWithProviders(<JoinPanel deck={DECK} />);
  return { createRoom, quickMatch };
};

describe('JoinPanel', () => {
  it('plays with the account name when signed in', async () => {
    apiServer.use(
      http.get('*/api/health', () => HttpResponse.json({ status: 'ok' })),
      http.get('*/api/auth/session', () =>
        HttpResponse.json({
          profile: {
            id: '11111111-1111-4111-8111-111111111111',
            name: 'Vesemir',
            username: 'vesemir',
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        }),
      ),
    );
    const { createRoom } = renderPanel();
    expect(await screen.findByText('Conectado como Vesemir')).toBeInTheDocument();
    expect(screen.queryByLabelText('Seu nome')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Criar sala' }));
    expect(createRoom).toHaveBeenCalledWith({
      name: 'Vesemir',
      deck: DECK,
      mutators: [],
      cardMode: 'free',
    });
  });

  it('creates a room without rules by default', async () => {
    const { createRoom } = renderPanel();
    await userEvent.type(screen.getByLabelText('Seu nome'), 'Geralt');
    await userEvent.click(screen.getByRole('button', { name: 'Criar sala' }));
    expect(createRoom).toHaveBeenCalledWith({
      name: 'Geralt',
      deck: DECK,
      mutators: [],
      cardMode: 'free',
    });
  });

  it('creates a room with the rules chosen for it', async () => {
    const { createRoom } = renderPanel();
    await userEvent.click(screen.getByRole('button', { name: 'Regras da sala' }));
    const dialog = screen.getByRole('dialog', { name: 'Regras da sala' });
    await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Sem líderes' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Fechar' }));
    expect(screen.getByRole('button', { name: 'Regras da sala' })).toHaveAccessibleDescription(
      '1 regra especial',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Criar sala' }));
    expect(createRoom).toHaveBeenCalledWith(
      expect.objectContaining({ deck: DECK, mutators: ['noLeaders'], cardMode: 'free' }),
    );
  });

  it('creates a room with the cards of the collection when chosen', async () => {
    const { createRoom } = renderPanel();
    await userEvent.click(screen.getByRole('button', { name: 'Regras da sala' }));
    const dialog = screen.getByRole('dialog', { name: 'Regras da sala' });
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Minha coleção' }));
    expect(
      within(dialog).getByText('Entre numa conta para jogar com a sua coleção.'),
    ).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Fechar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Criar sala' }));
    expect(createRoom).toHaveBeenCalledWith(
      expect.objectContaining({ deck: DECK, mutators: [], cardMode: 'collection' }),
    );
  });

  it('shows that a room uses only the cards of the collection', () => {
    renderWithProviders(
      <RoomCodePanel code="ABCDE" mutators={[]} cardMode="collection" onCancel={vi.fn()} />,
    );
    expect(screen.getByText('Só cartas da coleção')).toBeInTheDocument();
  });

  it('enters the quick match without asking for rules', async () => {
    const { quickMatch } = renderPanel();
    await userEvent.click(screen.getByRole('button', { name: 'Procurar partida' }));
    expect(quickMatch).toHaveBeenCalledWith(expect.objectContaining({ deck: DECK }));
  });
});

describe('RoomCodePanel', () => {
  it('shows the rules of the room while waiting for the opponent', () => {
    renderWithProviders(
      <RoomCodePanel code="ABCDE" mutators={['noLeaders', 'fullHands']} onCancel={vi.fn()} />,
    );
    expect(screen.getByText('Regras: Sem líderes, Mãos cheias')).toBeInTheDocument();
  });

  it('shows no rules line for a room without rules', () => {
    renderWithProviders(<RoomCodePanel code="ABCDE" mutators={[]} onCancel={vi.fn()} />);
    expect(screen.queryByText(/^Regras:/)).not.toBeInTheDocument();
  });
});
