import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { ChoiceGroup } from './ChoiceGroup';

const SIZES = ['P', 'M', 'G'] as const;

const SizeChoice = () => {
  const [size, setSize] = useState<(typeof SIZES)[number]>('P');
  return (
    <ChoiceGroup
      title="Tamanho"
      options={SIZES}
      value={size}
      renderOption={(option) => option}
      onChange={setSize}
    />
  );
};

describe('ChoiceGroup', () => {
  it('selects the option clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SizeChoice />);

    await user.click(screen.getByRole('radio', { name: 'M' }));
    expect(screen.getByRole('radio', { name: 'M' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'P' })).not.toBeChecked();
  });

  it('is one tab stop, and the arrow keys move the selection around it', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SizeChoice />);

    await user.tab();
    expect(screen.getByRole('radio', { name: 'P' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'G' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'G' })).toHaveFocus();
    await user.keyboard('{ArrowRight}{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'M' })).toBeChecked();
    await user.tab();
    expect(document.body).toHaveFocus();
  });
});
