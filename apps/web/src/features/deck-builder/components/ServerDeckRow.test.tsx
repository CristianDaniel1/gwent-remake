import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TEST_DECKS } from '@/test/decks';
import { renderWithProviders } from '@/test/render';
import { ServerDeckRow } from './ServerDeckRow';

const RECORD = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Meu baralho',
  deck: TEST_DECKS.p1,
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const renderRow = () => {
  const onRemove = vi.fn();
  renderWithProviders(
    <ul>
      <ServerDeckRow record={RECORD} busy={false} onLoad={vi.fn()} onRemove={onRemove} />
    </ul>,
  );
  return { onRemove };
};

describe('ServerDeckRow', () => {
  it('asks before deleting a deck', async () => {
    const user = userEvent.setup();
    const { onRemove } = renderRow();

    await user.click(screen.getByRole('button', { name: 'Excluir: Meu baralho' }));
    expect(onRemove).not.toHaveBeenCalled();
    expect(screen.getByText('Excluir "Meu baralho"?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it('keeps the deck when the deletion is cancelled', async () => {
    const user = userEvent.setup();
    const { onRemove } = renderRow();

    await user.click(screen.getByRole('button', { name: 'Excluir: Meu baralho' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onRemove).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Carregar' })).toBeInTheDocument();
  });
});
