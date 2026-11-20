import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { UpdatePrompt } from './UpdatePrompt';

const registration = vi.hoisted(() => ({
  needRefresh: false,
  setNeedRefresh: vi.fn<(value: boolean) => void>(),
  updateServiceWorker: vi.fn<(reload?: boolean) => Promise<void>>(),
}));

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [registration.needRefresh, registration.setNeedRefresh],
    offlineReady: [false, vi.fn()],
    updateServiceWorker: registration.updateServiceWorker,
  }),
}));

afterEach(() => {
  registration.needRefresh = false;
  vi.clearAllMocks();
});

describe('UpdatePrompt', () => {
  it('shows nothing while the game is up to date', () => {
    renderWithProviders(<UpdatePrompt />);
    expect(screen.queryByRole('region', { name: 'Atualização do jogo' })).not.toBeInTheDocument();
  });

  it('reloads with the new version when the player asks', async () => {
    registration.needRefresh = true;
    renderWithProviders(<UpdatePrompt />);
    expect(screen.getByText('Há uma nova versão do jogo.')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
    expect(registration.updateServiceWorker).toHaveBeenCalledWith(true);
  });

  it('hides the notice when the player leaves it for later', async () => {
    registration.needRefresh = true;
    renderWithProviders(<UpdatePrompt />);
    await userEvent.click(screen.getByRole('button', { name: 'Depois' }));
    expect(registration.setNeedRefresh).toHaveBeenCalledWith(false);
  });
});
