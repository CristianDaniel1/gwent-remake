import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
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

const STAGE_WIDTH = 1000;

const drag = (fromX: number, toX: number, element: Element) => {
  const pointer = { pointerId: 1, isPrimary: true, button: 0, buttons: 1 };
  fireEvent.pointerDown(element, { ...pointer, clientX: fromX });
  fireEvent.pointerMove(element, { ...pointer, clientX: fromX + (toX - fromX) / 10 });
  fireEvent.pointerMove(element, { ...pointer, clientX: toX });
  fireEvent.pointerUp(element, { ...pointer, buttons: 0, clientX: toX });
  fireEvent.click(element, { detail: 1 });
};

describe('Carousel', () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(STAGE_WIDTH);
    HTMLElement.prototype.setPointerCapture = vi.fn();
  });

  it('starts on the given slide and shows its details', () => {
    renderCarousel({ startIndex: 1 });
    expect(screen.getByRole('dialog', { name: 'Escolha' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Escolher: Beta' })).toBeInTheDocument();
    expect(screen.getByText('Detalhes de Beta')).toBeInTheDocument();
  });

  it('centers a side slide when clicked and selects the center slide', async () => {
    const user = userEvent.setup();
    const { onSelect } = renderCarousel();
    await user.click(screen.getByRole('button', { name: 'Gama' }));
    expect(onSelect).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Escolher: Gama' }));
    expect(onSelect).toHaveBeenCalledWith(2);
  });

  it('disables the arrows at the ends', async () => {
    const user = userEvent.setup();
    renderCarousel();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Próximo' }));
    await user.click(screen.getByRole('button', { name: 'Próximo' }));
    expect(screen.getByRole('button', { name: 'Próximo' })).toBeDisabled();
    expect(screen.getByText('Detalhes de Gama')).toBeInTheDocument();
  });

  it('moves, picks and closes with the keyboard', async () => {
    const user = userEvent.setup();
    const { onSelect, onClose } = renderCarousel();
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onSelect).toHaveBeenCalledWith(1);
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('follows a drag to another slide without picking it', () => {
    const { onSelect } = renderCarousel();
    drag(500, 325, screen.getByRole('button', { name: 'Escolher: Alfa' }));
    expect(screen.getByRole('button', { name: 'Escolher: Beta' })).toBeInTheDocument();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('stays on the first slide when dragged past the start', () => {
    renderCarousel();
    drag(300, 900, screen.getByRole('dialog'));
    expect(screen.getByRole('button', { name: 'Escolher: Alfa' })).toBeInTheDocument();
  });

  it('still picks the center slide when the pointer barely moves', () => {
    const { onSelect } = renderCarousel();
    drag(500, 497, screen.getByRole('button', { name: 'Escolher: Alfa' }));
    expect(onSelect).toHaveBeenCalledWith(0);
  });
});
