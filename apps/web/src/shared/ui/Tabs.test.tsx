import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { Tabs } from './Tabs';

const TABS = ['cartas', 'trilhas'] as const;

const PageTabs = () => {
  const [tab, setTab] = useState<(typeof TABS)[number]>('cartas');
  return <Tabs tabs={TABS} current={tab} labelOf={(name) => name} onChange={setTab} />;
};

describe('Tabs', () => {
  it('opens a tab with a click or with the arrow keys', async () => {
    const user = userEvent.setup();
    renderWithProviders(<PageTabs />);

    await user.click(screen.getByRole('tab', { name: 'trilhas' }));
    expect(screen.getByRole('tab', { name: 'trilhas', selected: true })).toBeInTheDocument();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'cartas', selected: true })).toHaveFocus();
  });
});
