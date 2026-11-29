import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { Modal } from './Modal';

describe('Modal', () => {
  it('closes with the X button and with Escape', async () => {
    const onClose = vi.fn();
    renderWithProviders(
      <Modal title="Regras" onClose={onClose}>
        <p>Conteúdo</p>
      </Modal>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('closes on a click outside the panel but not on a click inside it', async () => {
    const onClose = vi.fn();
    renderWithProviders(
      <Modal title="Regras" onClose={onClose}>
        <p>Conteúdo</p>
      </Modal>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Regras' });

    await userEvent.click(screen.getByText('Conteúdo'));
    expect(onClose).not.toHaveBeenCalled();

    const backdrop = dialog.parentElement!;
    fireEvent.pointerDown(backdrop);
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('stays open without a close action', async () => {
    renderWithProviders(<Modal title="Escolha">{null}</Modal>);

    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('dialog', { name: 'Escolha' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Fechar' })).not.toBeInTheDocument();
  });

  it('moves the focus into the dialog when it opens', () => {
    renderWithProviders(<Modal title="Regras" onClose={vi.fn()} />);
    expect(screen.getByRole('dialog', { name: 'Regras' })).toHaveFocus();
  });

  it('closes only the dialog in front with Escape', async () => {
    const closeBack = vi.fn();
    const closeFront = vi.fn();
    renderWithProviders(
      <>
        <Modal title="Atrás" onClose={closeBack} />
        <Modal title="Frente" onClose={closeFront} />
      </>,
    );

    await userEvent.keyboard('{Escape}');
    expect(closeFront).toHaveBeenCalledOnce();
    expect(closeBack).not.toHaveBeenCalled();
  });
});
