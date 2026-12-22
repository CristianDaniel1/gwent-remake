import { deckStats, FACTIONS, leadersOf, rewardTrack, STARTER_COLLECTION } from '@gwent/engine';
import { encodeDeckCode } from '@gwent/shared';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockSignedIn } from '@/test/account';
import { useSettingsStore } from '@/features/settings';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { DeckBuilderPage } from './DeckBuilderPage';
import { selectCurrentDeck, useDecksStore } from './store/decks.store';

const initial = useDecksStore.getState();
const currentDeck = () => selectCurrentDeck(useDecksStore.getState());

beforeEach(() => useDecksStore.setState(initial, true));

describe('DeckBuilderPage with the collection', () => {
  const signedInWithStarter = () => {
    mockSignedIn();
    apiServer.use(
      http.get('*/api/profiles/:id/collection', () =>
        HttpResponse.json({
          cards: [...STARTER_COLLECTION],
          tracks: Object.fromEntries(FACTIONS.map((faction) => [faction, { remaining: 0 }])),
        }),
      ),
    );
  };

  const withMissingCard = () => {
    const [missing] = rewardTrack('realms');
    if (missing === undefined) throw new Error('empty realms track');
    const deck = currentDeck();
    useDecksStore.setState((state) => ({
      decks: { ...state.decks, realms: { ...deck, cards: [...deck.cards, [missing, 1]] } },
      ownedDecks: {
        ...state.ownedDecks,
        realms: { ...deck, cards: [...deck.cards, [missing, 1]] },
      },
    }));
    return missing;
  };
  const ownedDeckHas = (cardId: number) =>
    useDecksStore.getState().ownedDecks.realms.cards.some(([id]) => id === cardId);
  const freeDeckHas = (cardId: number) =>
    useDecksStore.getState().decks.realms.cards.some(([id]) => id === cardId);

  it('edits a separate deck made only of owned cards, keeping the free deck', async () => {
    signedInWithStarter();
    useSettingsStore.getState().update({ cardMode: 'collection' });
    const missing = withMissingCard();
    renderWithProviders(<DeckBuilderPage />);

    await waitFor(() => expect(ownedDeckHas(missing)).toBe(false));
    expect(useDecksStore.getState().pool).toBe('owned');
    expect(freeDeckHas(missing)).toBe(true);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Iniciar jogo' })).toBeEnabled());
  });

  it('limits a campaign deck to the owned cards even in the free mode', async () => {
    signedInWithStarter();
    const missing = withMissingCard();
    renderWithProviders(<DeckBuilderPage />, {
      route: { path: '/deck-builder', entry: '/deck-builder?campaign=tavern-keeper' },
    });

    await waitFor(() => expect(ownedDeckHas(missing)).toBe(false));
    expect(screen.getByText('Seu oponente: Bram, o taverneiro')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Desafiar' })).toBeEnabled());
  });

  it('uses the free decks without the collection', () => {
    renderWithProviders(<DeckBuilderPage />);
    expect(useDecksStore.getState().pool).toBe('free');
  });
});

describe('DeckBuilderPage', () => {
  it('shows the current faction and a deck ready to play', () => {
    renderWithProviders(<DeckBuilderPage />);
    expect(screen.getByRole('heading', { name: 'Reinos do Norte' })).toBeInTheDocument();
    expect(screen.getByText('Baralho pronto para jogar')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Iniciar jogo' })).toBeEnabled();
  });

  it('adds a copy when clicking the collection and removes it when clicking the deck', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeckBuilderPage />);
    const before = deckStats(currentDeck()).total;
    const collection = screen.getByRole('region', { name: 'Coleção de cartas' });
    await user.click(within(collection).getAllByRole('button', { name: /^Adicionar / })[0]!);
    expect(deckStats(currentDeck()).total).toBe(before + 1);

    const deck = screen.getByRole('region', { name: 'Cartas no baralho' });
    await user.click(within(deck).getAllByRole('button', { name: /^Remover / })[0]!);
    expect(deckStats(currentDeck()).total).toBe(before);
  });

  it('blocks starting with an incomplete deck and shows the reason', () => {
    useDecksStore.setState((state) => ({
      decks: { ...state.decks, realms: { faction: 'realms', leader: 22, cards: [[27, 1]] } },
    }));
    renderWithProviders(<DeckBuilderPage />);
    expect(screen.getByRole('button', { name: 'Iniciar jogo' })).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'São necessárias pelo menos 22 unidades (agora: 1).',
    );
  });

  it('shows an error when importing an invalid file', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeckBuilderPage />);
    const file = new File(['this is not json'], 'deck.json', { type: 'application/json' });
    await user.upload(screen.getByLabelText('Importar baralho'), file);
    expect(await screen.findByRole('status')).toHaveTextContent(
      'O baralho enviado não pôde ser lido!',
    );
  });

  it('switches faction and deck when importing a valid deck', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeckBuilderPage />);
    const deck = { faction: 'monsters', leader: 93, cards: [[98, 1]] };
    const file = new File([JSON.stringify(deck)], 'deck.json', { type: 'application/json' });
    await user.upload(screen.getByLabelText('Importar baralho'), file);
    expect(await screen.findByRole('heading', { name: 'Monstros' })).toBeInTheDocument();
    expect(currentDeck()).toEqual(deck);
  });

  it('shows the code of the current deck', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeckBuilderPage />);
    await user.click(screen.getByRole('button', { name: 'Código do baralho' }));
    expect(screen.getByLabelText('Código deste baralho')).toHaveValue(
      encodeDeckCode(currentDeck()),
    );
  });

  it('loads a deck from a pasted code', async () => {
    const user = userEvent.setup();
    const deck = { faction: 'monsters' as const, leader: 93, cards: [[98, 1] as const] };
    renderWithProviders(<DeckBuilderPage />);
    await user.click(screen.getByRole('button', { name: 'Código do baralho' }));
    await user.type(screen.getByLabelText('Colar código de outro baralho'), encodeDeckCode(deck));
    await user.click(screen.getByRole('button', { name: 'Carregar' }));
    expect(await screen.findByRole('heading', { name: 'Monstros' })).toBeInTheDocument();
    expect(currentDeck()).toEqual(deck);
    expect(screen.getByRole('status')).toHaveTextContent('Baralho importado');
  });

  it('rejects an invalid deck code and keeps the deck', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeckBuilderPage />);
    const before = currentDeck();
    await user.click(screen.getByRole('button', { name: 'Código do baralho' }));
    await user.type(screen.getByLabelText('Colar código de outro baralho'), 'NR-1-oops');
    await user.click(screen.getByRole('button', { name: 'Carregar' }));
    const dialog = screen.getByRole('dialog', { name: 'Código do baralho' });
    expect(within(dialog).getByRole('status')).toHaveTextContent('Código de baralho inválido.');
    expect(currentDeck()).toEqual(before);
  });

  it('switches faction with the faction carousel', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeckBuilderPage />);
    await user.click(screen.getByRole('button', { name: 'Trocar facção' }));
    const dialog = screen.getByRole('dialog', { name: 'Escolha a facção' });
    expect(
      within(dialog).getByRole('button', { name: 'Escolher: Reinos do Norte' }),
    ).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Monstros' }));
    await user.click(within(dialog).getByRole('button', { name: 'Escolher: Monstros' }));
    expect(useDecksStore.getState().faction).toBe('monsters');
  });

  it('closes the faction carousel without changing faction', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeckBuilderPage />);
    await user.click(screen.getByRole('button', { name: 'Trocar facção' }));
    await user.click(screen.getByRole('button', { name: 'Próxima facção' }));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(useDecksStore.getState().faction).toBe('realms');
  });

  it('steps to the next and previous faction with the header arrows', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeckBuilderPage />);
    await user.click(screen.getByRole('button', { name: 'Próxima facção: Império de Nilfgaard' }));
    expect(useDecksStore.getState().faction).toBe('nilfgaard');

    await user.click(screen.getByRole('button', { name: 'Facção anterior: Reinos do Norte' }));
    await user.click(screen.getByRole('button', { name: 'Facção anterior: Skellige' }));
    expect(useDecksStore.getState().faction).toBe('skellige');
  });

  it('picks another leader with the leader carousel', async () => {
    const user = userEvent.setup();
    const [first, second] = leadersOf('realms');
    useDecksStore.getState().setLeader(first!.id);
    renderWithProviders(<DeckBuilderPage />);
    await user.click(screen.getByRole('button', { name: /^Líder: / }));
    const dialog = screen.getByRole('dialog', { name: 'Escolha o líder' });
    await user.click(within(dialog).getByRole('button', { name: 'Próximo líder' }));
    await user.keyboard('{Enter}');
    expect(currentDeck().leader).toBe(second!.id);
  });

  it('saves the chosen computer difficulty for the next match', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeckBuilderPage />);
    await user.click(screen.getByRole('button', { name: 'Opções da partida' }));
    const group = screen.getByRole('radiogroup', { name: 'Dificuldade do computador' });
    expect(within(group).getByRole('radio', { name: 'Normal' })).toBeChecked();
    await user.click(within(group).getByRole('radio', { name: 'Difícil' }));
    expect(within(group).getByRole('radio', { name: 'Difícil' })).toBeChecked();
    expect(useSettingsStore.getState().botDifficulty).toBe('hard');
  });

  it('saves the chosen match rules for the next match', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeckBuilderPage />);
    await user.click(screen.getByRole('button', { name: 'Opções da partida' }));
    const rules = screen.getByRole('group', { name: 'Regras especiais' });
    await user.click(within(rules).getByRole('checkbox', { name: 'Sem líderes' }));
    await user.click(within(rules).getByRole('checkbox', { name: 'Inspiração' }));
    expect(useSettingsStore.getState().mutators).toEqual(['noLeaders', 'inspiration']);
    await user.click(within(rules).getByRole('checkbox', { name: 'Sem líderes' }));
    expect(useSettingsStore.getState().mutators).toEqual(['inspiration']);
    expect(screen.getByText('Normal · 1 regra especial')).toBeInTheDocument();
  });
});
