import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { CopyButton } from './CopyButton';

const mockClipboard = (writeText: (text: string) => Promise<void>) =>
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

describe('CopyButton', () => {
  it('copies the text and says it was copied', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue();
    renderWithProviders(<CopyButton text="ABCDE" />);
    mockClipboard(writeText);

    await user.click(screen.getByRole('button', { name: 'Copiar' }));
    expect(writeText).toHaveBeenCalledWith('ABCDE');
    expect(screen.getByRole('button', { name: 'Copiado!' })).toBeInTheDocument();
  });

  it('says when the copy failed', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    renderWithProviders(<CopyButton text="ABCDE" label="Copiar código" />);
    mockClipboard(() => Promise.reject(new Error('blocked')));

    await user.click(screen.getByRole('button', { name: 'Copiar código' }));
    expect(screen.getByRole('button', { name: 'Não foi possível copiar.' })).toBeInTheDocument();
  });
});
