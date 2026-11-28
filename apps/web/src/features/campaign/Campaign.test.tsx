import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { CampaignPage } from './CampaignPage';
import { useCampaignStore } from './store/campaign.store';

const PROFILE = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Ciri',
  username: 'ciri',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const online = (signedIn: boolean, beaten: string[] = []) =>
  apiServer.use(
    http.get('*/api/health', () => HttpResponse.json({ status: 'ok' })),
    http.get('*/api/auth/session', () => HttpResponse.json(signedIn ? { profile: PROFILE } : {})),
    http.get('*/api/profiles/:id/campaign', () => HttpResponse.json({ beaten })),
  );

describe('CampaignPage', () => {
  beforeEach(() => useCampaignStore.setState({ beaten: [] }));

  it('opens only the first opponent at the start, with the hero it gives', async () => {
    online(false);
    renderWithProviders(<CampaignPage />);
    const keeper = await screen.findByRole('region', { name: 'Bram, o taverneiro' });
    expect(within(keeper).getByRole('button', { name: 'Desafiar' })).toBeVisible();
    expect(within(keeper).getByText('Tibor Eggebracht')).toBeVisible();
    expect(await screen.findByText(/Sem conta, a campanha fica guardada/)).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Vattier, o mestre espião' }));
    const spymaster = await screen.findByRole('region', { name: 'Vattier, o mestre espião' });
    await waitFor(() => expect(spymaster).toBeVisible());
    expect(within(spymaster).queryByRole('button')).not.toBeInTheDocument();
    expect(within(spymaster).getByText('Vença o oponente anterior para desafiar')).toBeVisible();
  });

  it('follows the progress of the account when signed in', async () => {
    online(true, ['tavern-keeper', 'spymaster']);
    renderWithProviders(<CampaignPage />);
    expect(await screen.findByText('2 de 8 oponentes vencidos')).toBeVisible();
    const hunter = await screen.findByRole('region', { name: 'O Cavaleiro Vermelho' });
    expect(within(hunter).getByRole('button', { name: 'Desafiar' })).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Bram, o taverneiro' }));
    const keeper = await screen.findByRole('region', { name: 'Bram, o taverneiro' });
    await waitFor(() => expect(keeper).toBeVisible());
    expect(within(keeper).getByText('Vencido')).toBeVisible();
    expect(within(keeper).getByText('Herói conquistado')).toBeVisible();
    expect(within(keeper).getByRole('button', { name: 'Jogar de novo' })).toBeVisible();
  });

  it('keeps the progress of a player without an account in this browser', async () => {
    useCampaignStore.getState().markBeaten('tavern-keeper');
    online(false);
    renderWithProviders(<CampaignPage />);
    const spymaster = await screen.findByRole('region', { name: 'Vattier, o mestre espião' });
    expect(within(spymaster).getByRole('button', { name: 'Desafiar' })).toBeVisible();
  });
});
