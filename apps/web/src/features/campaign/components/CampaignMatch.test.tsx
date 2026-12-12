import { findCampaignOpponent } from '@gwent/engine';
import { act, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { Providers } from '@/app/providers';
import { createQueryClient } from '@/app/query-client';
import { ACCOUNT_QUERY_KEYS } from '@/features/account';
import { useGameStore } from '@/features/game';
import { mockSignedIn, TEST_PROFILE } from '@/test/account';
import { CampaignMatch } from './CampaignMatch';

const currentOrigin = () => {
  const match = useGameStore.getState().match;
  return match?.mode === 'local' ? match.origin : null;
};

describe('CampaignMatch', () => {
  afterEach(() => useGameStore.getState().leave());

  it('keeps the match running when the account is lost mid-match', async () => {
    mockSignedIn();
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
    await waitFor(() =>
      expect(queryClient.getQueryData(ACCOUNT_QUERY_KEYS.session)).toEqual(TEST_PROFILE),
    );
    const started = currentOrigin();
    expect(started).not.toBeNull();

    // TanStack Query notifies observers on a timer, so let one task run before checking.
    await act(async () => {
      queryClient.setQueryData(ACCOUNT_QUERY_KEYS.session, null);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(currentOrigin()).toBe(started);
  });
});
