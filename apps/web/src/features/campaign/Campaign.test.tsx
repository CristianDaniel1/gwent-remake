import { screen, within } from '@testing-library/react';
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
    const keeper = await screen.findByRole('listitem', { name: 'Bram, o taverneiro' });
    expect(within(keeper).getByRole('button', { name: 'Desafiar' })).toBeVisible();
    expect(within(keeper).getByText('Recompensa: Tibor Eggebracht')).toBeVisible();
    const spymaster = screen.getByRole('listitem', { name: 'Vattier, o mestre espião' });
    expect(within(spymaster).queryByRole('button')).not.toBeInTheDocument();
    expect(within(spymaster).getByText('Vença o oponente anterior para desafiar')).toBeVisible();
    expect(await screen.findByText(/Sem conta, a campanha fica guardada/)).toBeVisible();
  });

  it('follows the progress of the account when signed in', async () => {
    online(true, ['tavern-keeper', 'spymaster']);
    renderWithProviders(<CampaignPage />);
    expect(await screen.findByText('2 de 8 oponentes vencidos')).toBeVisible();
    const hunter = screen.getByRole('listitem', { name: 'O Cavaleiro Vermelho' });
    expect(within(hunter).getByRole('button', { name: 'Desafiar' })).toBeVisible();
    const keeper = screen.getByRole('listitem', { name: 'Bram, o taverneiro' });
    expect(within(keeper).getByText('Vencido')).toBeVisible();
    expect(within(keeper).getByRole('button', { name: 'Jogar de novo' })).toBeVisible();
  });

  it('keeps the progress of a player without an account in this browser', async () => {
    useCampaignStore.getState().markBeaten('tavern-keeper');
    online(false);
    renderWithProviders(<CampaignPage />);
    const spymaster = await screen.findByRole('listitem', { name: 'Vattier, o mestre espião' });
    expect(within(spymaster).getByRole('button', { name: 'Desafiar' })).toBeVisible();
  });
});
