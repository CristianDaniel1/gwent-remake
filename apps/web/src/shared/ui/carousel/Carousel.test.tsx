import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import type { CarouselItem } from '../../interfaces/carousel';
import { Carousel } from './Carousel';

const ITEMS: CarouselItem[] = ['Alfa', 'Beta', 'Gama'].map((name) => ({
  key: name,
  label: name,
  content: <span>{name}</span>,
}));

const renderCarousel = (props: Partial<Parameters<typeof Carousel>[0]> = {}) => {
  const onSelect = vi.fn();
  const onClose = vi.fn();
  renderWithProviders(
    <Carousel
      title="Escolha"
      items={ITEMS}
      selectLabel="Escolher"
      onSelect={onSelect}
      onClose={onClose}
      previousLabel="Anterior"
      nextLabel="Próximo"
      details={(index) => <p>Detalhes de {ITEMS[index]?.label}</p>}
      {...props}
    />,
  );
  return { onSelect, onClose };
};

describe('Carousel', () => {
  it('starts on the given slide and shows its details', () => {
    renderCarousel({ startIndex: 1 });
    expect(screen.getByRole('dialog', { name: 'Escolha' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Escolher: Beta' })).toBeInTheDocument();
    expect(screen.getByText('Detalhes de Beta')).toBeInTheDocument();
  });

  it('centers a side slide when clicked and selects the center slide', async () => {
    const { onSelect } = renderCarousel();
    await userEvent.click(screen.getByRole('button', { name: 'Gama' }));
    expect(onSelect).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Escolher: Gama' }));
    expect(onSelect).toHaveBeenCalledWith(2);
  });

  it('disables the arrows at the ends', async () => {
    renderCarousel();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Próximo' }));
    await userEvent.click(screen.getByRole('button', { name: 'Próximo' }));
    expect(screen.getByRole('button', { name: 'Próximo' })).toBeDisabled();
    expect(screen.getByText('Detalhes de Gama')).toBeInTheDocument();
  });

  it('moves, picks and closes with the keyboard', async () => {
    const { onSelect, onClose } = renderCarousel();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(onSelect).toHaveBeenCalledWith(1);
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });
});
