import { allCardDefs, findCardDef, rewardTrack, STARTER_COLLECTION } from '@gwent/engine';
import type { Collection } from '@gwent/shared';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { CollectionPage } from './CollectionPage';

const PROFILE = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Ciri',
  username: 'ciri',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const COLLECTION: Collection = {
  cards: [...STARTER_COLLECTION],
  tracks: {
    realms: { next: rewardTrack('realms')[0], remaining: 22 },
    nilfgaard: { remaining: 0 },
    monsters: { next: rewardTrack('monsters')[0], remaining: 1 },
    scoiatael: { next: rewardTrack('scoiatael')[0], remaining: 22 },
    skellige: { next: rewardTrack('skellige')[0], remaining: 14 },
  },
};

const online = (signedIn: boolean) =>
  apiServer.use(
    http.get('*/api/health', () => HttpResponse.json({ status: 'ok' })),
    http.get('*/api/auth/session', () => HttpResponse.json(signedIn ? { profile: PROFILE } : {})),
    http.get('*/api/profiles/:id/collection', () => HttpResponse.json(COLLECTION)),
  );

describe('CollectionPage', () => {
  it('shows the next card and the wins left in each faction track', async () => {
    online(true);
    renderWithProviders(<CollectionPage />);
    await userEvent.click(await screen.findByRole('tab', { name: 'Coleção completa' }));
    const realms = await screen.findByRole('region', { name: 'Reinos do Norte' });
    const firstCard = findCardDef(rewardTrack('realms')[0] ?? -1);
    if (!firstCard) throw new Error('empty realms track');
    expect(within(realms).getByRole('img')).toBeInTheDocument();
    expect(
      within(realms).getByText('Faltam 22 vitórias para completar a trilha'),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Monstros' })).getByText(
        'Falta 1 vitória para completar a trilha',
      ),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Império de Nilfgaard' })).getByText(
        'Trilha completa',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Heróis e líderes especiais')).toBeInTheDocument();
  });

  it('lists only the cards the account owns, by faction', async () => {
    online(true);
    renderWithProviders(<CollectionPage />);
    const realms = await screen.findByRole('list', { name: 'Reinos do Norte' });
    const owned = allCardDefs().filter(
      (def) => def.faction === 'realms' && STARTER_COLLECTION.has(def.id),
    );
    expect(within(realms).getAllByRole('listitem')).toHaveLength(owned.length);

    await userEvent.click(screen.getByRole('button', { name: 'Neutras' }));
    expect(await screen.findByRole('list', { name: 'Neutras' })).toBeInTheDocument();
  });

  it('keeps the special and weather cards in their own filter', async () => {
    online(true);
    renderWithProviders(<CollectionPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Especiais' }));
    const specials = await screen.findByRole('list', { name: 'Especiais' });
    const owned = allCardDefs().filter(
      (def) =>
        (def.faction === 'special' || def.faction === 'weather') && STARTER_COLLECTION.has(def.id),
    );
    expect(within(specials).getAllByRole('listitem')).toHaveLength(owned.length);
    expect(screen.queryByRole('list', { name: 'Neutras' })).not.toBeInTheDocument();
  });

  it('opens a card with its copies and abilities', async () => {
    online(true);
    renderWithProviders(<CollectionPage />);
    const realms = await screen.findByRole('list', { name: 'Reinos do Norte' });
    const [first] = within(realms).getAllByRole('button');
    if (!first) throw new Error('no realms card');
    await userEvent.click(first);
    const viewer = await screen.findByRole('dialog', { name: 'Minhas cartas' });
    expect(within(viewer).getByText(/^Você tem \d+ cópias?$/)).toBeInTheDocument();
  });

  it('opens a missing hero over the whole page, outside the scrolling panel', async () => {
    online(true);
    renderWithProviders(<CollectionPage />);
    await userEvent.click(await screen.findByRole('tab', { name: 'Coleção completa' }));
    const missing = screen.getByRole('region', { name: 'Heróis e líderes especiais' });
    const [first] = within(missing).getAllByRole('button');
    if (!first) throw new Error('no missing hero');
    await userEvent.click(first);
    const viewer = await screen.findByRole('dialog', { name: 'Heróis e líderes especiais' });
    expect(within(viewer).getByText('Você ainda não tem esta carta')).toBeInTheDocument();
    expect(missing.contains(viewer)).toBe(false);
  });

  it('asks to sign in without an account', async () => {
    online(false);
    renderWithProviders(<CollectionPage />);
    expect(
      await screen.findByText('Crie uma conta ou entre para ter uma coleção.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Nome de usuário')).toBeInTheDocument();
  });
});
