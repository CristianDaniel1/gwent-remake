import { Trophy } from 'lucide-react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { HeaderAction } from './HeaderAction';
import { PageHeader } from './PageHeader';

describe('PageHeader', () => {
  it('shows the title and goes back', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    renderWithProviders(<PageHeader onBack={onBack} title="Conta" subtitle="Seus dados" />);

    expect(screen.getByRole('heading', { level: 1, name: 'Conta' })).toBeInTheDocument();
    expect(screen.getByText('Seus dados')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Voltar ao menu' }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('runs the page action and leaves the heading to the page when it has no title', async () => {
    const user = userEvent.setup();
    const onRanking = vi.fn();
    renderWithProviders(
      <PageHeader
        onBack={vi.fn()}
        backLabel="Voltar à campanha"
        action={<HeaderAction icon={Trophy} label="Ranking" onClick={onRanking} />}
      />,
    );

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Voltar à campanha' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ranking' }));
    expect(onRanking).toHaveBeenCalledOnce();
  });
});
