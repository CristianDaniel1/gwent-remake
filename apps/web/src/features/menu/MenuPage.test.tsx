import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSettingsStore } from '@/features/settings';
import type * as Env from '@/shared/config/env';
import i18n from '@/shared/i18n';
import { renderWithProviders } from '@/test/render';
import { MenuPage } from './MenuPage';

const build = vi.hoisted(() => ({ isDemo: false }));
vi.mock('@/shared/config/env', async (importOriginal) => ({
  ...(await importOriginal<typeof Env>()),
  get IS_DEMO() {
    return build.isDemo;
  },
}));

afterEach(async () => {
  build.isDemo = false;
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
    const user = userEvent.setup();
    renderWithProviders(<MenuPage />);
    await user.click(screen.getByRole('button', { name: 'Jogar online' }));

    const firstOption = await screen.findByRole('button', { name: 'Partida online' });
    expect(firstOption).toHaveFocus();
    for (const name of ['Torneios', 'Coleção', 'Conquistas', 'Histórico', 'Conta']) {
      expect(screen.getByRole('button', { name })).toBeEnabled();
    }

    await user.keyboard('{Escape}');
    expect(await screen.findByRole('button', { name: 'Jogar online' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Torneios' })).not.toBeInTheDocument();
  });

  it('opens on the online section when the address asks for it', () => {
    renderWithProviders(<MenuPage />, { route: { path: '/', entry: '/?menu=online' } });
    expect(screen.getByRole('button', { name: 'Partida online' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeInTheDocument();
  });

  it('moves through the menu with the arrow keys, wrapping at the ends', async () => {
    const user = userEvent.setup();
    renderWithProviders(<MenuPage />);
    const menu = screen.getByRole('navigation', { name: 'Menu principal' });
    const buttons = within(menu).getAllByRole('button');
    buttons[0]!.focus();
    await user.keyboard('{ArrowDown}');
    expect(buttons[1]).toHaveFocus();
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(buttons.at(-1)).toHaveFocus();
  });

  it('changes the language in the settings and keeps the choice', async () => {
    const user = userEvent.setup();
    renderWithProviders(<MenuPage />);
    await user.click(screen.getByRole('button', { name: 'Configurações' }));
    const dialog = screen.getByRole('dialog', { name: 'Configurações' });
    await user.selectOptions(within(dialog).getByLabelText('Idioma'), 'es');

    expect(useSettingsStore.getState().language).toBe('es');
    expect(
      await screen.findByRole('button', { name: 'Jugar contra la computadora' }),
    ).toBeInTheDocument();
  });

  it('toggles the notifications', async () => {
    const user = userEvent.setup();
    renderWithProviders(<MenuPage />);
    await user.click(screen.getByRole('button', { name: 'Configurações' }));
    await user.click(screen.getByRole('checkbox', { name: 'Mostrar notificações na partida' }));
    expect(useSettingsStore.getState().notifications).toBe(false);
  });

  describe('in the demo build', () => {
    beforeEach(() => {
      build.isDemo = true;
    });

    it('disables the online section and says what the demo has', () => {
      renderWithProviders(<MenuPage />);

      expect(screen.getByRole('button', { name: 'Jogar online' })).toBeDisabled();
      expect(screen.queryByText('Indisponível na demo')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Jogar contra o computador' })).toBeEnabled();
      expect(screen.getByRole('complementary', { name: 'Demo' })).toHaveTextContent(
        /progresso fica salvo neste navegador/,
      );
    });

    it('stays on the main section when the address asks for the online one', () => {
      renderWithProviders(<MenuPage />, { route: { path: '/', entry: '/?menu=online' } });
      expect(screen.queryByRole('button', { name: 'Partida online' })).not.toBeInTheDocument();
    });

    it('skips the disabled option with the arrow keys', async () => {
      const user = userEvent.setup();
      renderWithProviders(<MenuPage />);
      screen.getByRole('button', { name: 'Desafio diário' }).focus();
      await user.keyboard('{ArrowDown}');
      expect(screen.getByRole('button', { name: 'Configurações' })).toHaveFocus();
    });
  });
});
