import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentType } from 'react';
import { createMemoryRouter, Link, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { RootLayout } from './RootLayout';

const renderWithSlowPage = () => {
  let finishLoading: (page: { Component: ComponentType }) => void = () => {};
  const router = createMemoryRouter([
    {
      path: '/',
      Component: RootLayout,
      children: [
        { index: true, Component: () => <Link to="/slow">Abrir</Link> },
        {
          path: 'slow',
          lazy: () =>
            new Promise<{ Component: ComponentType }>((resolve) => {
              finishLoading = resolve;
            }),
        },
      ],
    },
  ]);
  render(<RouterProvider router={router} />);
  return { finish: () => finishLoading({ Component: () => <h1>Página lenta</h1> }) };
};

describe('NavigationProgress', () => {
  it('stays hidden while no page is loading', () => {
    renderWithSlowPage();

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows while the next page loads and hides once it opens', async () => {
    const user = userEvent.setup();
    const { finish } = renderWithSlowPage();

    await user.click(screen.getByRole('link', { name: 'Abrir' }));

    expect(screen.getByRole('status')).toHaveTextContent('Carregando…');
    expect(screen.getByRole('link', { name: 'Abrir' })).toBeInTheDocument();

    await act(async () => finish());

    expect(await screen.findByRole('heading', { name: 'Página lenta' })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
