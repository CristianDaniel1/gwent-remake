import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockOnline, mockSignedIn, mockSignedOut } from '@/test/account';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderWithProviders } from '@/test/render';
import { AccountGate } from './AccountGate';

const renderGate = () =>
  renderWithProviders(
    <AccountGate signedOut={<p>Entre na conta</p>}>
      {(profile) => <p>Olá, {profile.name}</p>}
    </AccountGate>,
  );

describe('AccountGate', () => {
  it('shows the content with the signed-in account', async () => {
    mockSignedIn();
    renderGate();
    expect(screen.getByRole('status')).toHaveTextContent('Carregando…');
    expect(await screen.findByText('Olá, Ciri')).toBeInTheDocument();
  });

  it('shows the signed-out content without an account', async () => {
    mockSignedOut();
    renderGate();
    expect(await screen.findByText('Entre na conta')).toBeInTheDocument();
  });

  it('explains when the server is offline', async () => {
    renderGate();
    expect(await screen.findByText(/^Servidor offline/)).toBeInTheDocument();
  });

  it('shows an error when the session cannot be read', async () => {
    mockOnline();
    apiServer.use(http.get('*/api/auth/session', () => HttpResponse.error()));
    renderGate();
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});
