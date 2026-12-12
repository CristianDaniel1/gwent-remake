import { findCampaignOpponent } from '@gwent/engine';
import { act, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { Providers } from '@/app/providers';
import { createQueryClient } from '@/app/query-client';
import { useGameStore } from '@/features/game';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { CampaignMatch } from './CampaignMatch';

const PROFILE = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Ciri',
  username: 'ciri',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const currentOrigin = () => {
  const match = useGameStore.getState().match;
  return match?.mode === 'local' ? match.origin : null;
};

describe('CampaignMatch', () => {
  afterEach(() => useGameStore.getState().leave());

  it('keeps the match running when the account is lost mid-match', async () => {
    apiServer.use(
      http.get('*/api/health', () => HttpResponse.json({ status: 'ok' })),
      http.get('*/api/auth/session', () => HttpResponse.json({ profile: PROFILE })),
    );
    const opponent = findCampaignOpponent('tavern-keeper');
    if (!opponent) throw new Error('Missing campaign opponent');
    const queryClient = createQueryClient();
    render(
      <MemoryRouter>
        <Providers queryClient={queryClient}>
          <CampaignMatch opponent={opponent} />
        </Providers>
      </MemoryRouter>,
    );
    await waitFor(() => expect(queryClient.getQueryData(['server', 'session'])).toEqual(PROFILE));
    const started = currentOrigin();
    expect(started).not.toBeNull();

    // TanStack Query notifies observers on a timer, so let one task run before checking.
    await act(async () => {
      queryClient.setQueryData(['server', 'session'], null);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(currentOrigin()).toBe(started);
  });
});
