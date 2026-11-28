import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { useSettingsStore } from '@/features/settings';
import i18n from '@/shared/i18n';
import { renderWithProviders } from '@/test/render';
import { MenuPage } from './MenuPage';

afterEach(async () => {
  useSettingsStore.setState({ language: null });
  await i18n.changeLanguage('pt-BR');
});

describe('MenuPage', () => {
  it('shows the title and the menu options', () => {
    renderWithProviders(<MenuPage />);
    expect(screen.getByRole('heading', { name: 'Gwent' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Jogar contra o computador' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Jogar online' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Torneios' })).not.toBeInTheDocument();
  });

  it('opens the online section with the account pages and goes back with Escape', async () => {
    renderWithProviders(<MenuPage />);
    await userEvent.click(screen.getByRole('button', { name: 'Jogar online' }));

    expect(await screen.findByRole('heading', { name: 'Jogar online' })).toBeInTheDocument();
    const firstOption = screen.getByRole('button', { name: 'Partida online' });
    expect(firstOption).toHaveFocus();
    for (const name of ['Torneios', 'Minhas cartas', 'Conquistas', 'Histórico', 'Conta']) {
      expect(screen.getByRole('button', { name })).toBeEnabled();
    }

    await userEvent.keyboard('{Escape}');
    expect(await screen.findByRole('button', { name: 'Jogar online' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Torneios' })).not.toBeInTheDocument();
  });

  it('opens on the online section when the address asks for it', () => {
    renderWithProviders(<MenuPage />, { route: { path: '/', entry: '/?menu=online' } });
    expect(screen.getByRole('button', { name: 'Partida online' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeInTheDocument();
  });

  it('moves through the menu with the arrow keys, wrapping at the ends', async () => {
    renderWithProviders(<MenuPage />);
    const menu = screen.getByRole('navigation', { name: 'Menu principal' });
    const buttons = within(menu).getAllByRole('button');
    buttons[0]!.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(buttons[1]).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(buttons.at(-1)).toHaveFocus();
  });

  it('changes the language in the settings and keeps the choice', async () => {
    renderWithProviders(<MenuPage />);
    await userEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    const dialog = screen.getByRole('dialog', { name: 'Configurações' });
    await userEvent.selectOptions(within(dialog).getByLabelText('Idioma'), 'es');

    expect(useSettingsStore.getState().language).toBe('es');
    expect(
      await screen.findByRole('button', { name: 'Jugar contra la computadora' }),
    ).toBeInTheDocument();
  });

  it('toggles the notifications', async () => {
    renderWithProviders(<MenuPage />);
    await userEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Mostrar notificações na partida' }),
    );
    expect(useSettingsStore.getState().notifications).toBe(false);
  });
});
