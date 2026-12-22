import { act, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockOnline } from '@/test/account';
import { apiServer, http, HttpResponse } from '@/test/msw';
import { renderHookWithProviders } from '@/test/render';
import { useQueryClient } from '@tanstack/react-query';
import { ACCOUNT_QUERY_KEYS } from '../constants/query-keys';
import { useServerStatus } from './account';

const renderStatus = () =>
  renderHookWithProviders(() => ({ status: useServerStatus(), client: useQueryClient() }));

describe('useServerStatus', () => {
  it('stays online when a single check fails', async () => {
    mockOnline();
    const { result } = renderStatus();
    await waitFor(() => expect(result.current.status.online).toBe(true));

    let failedChecks = 0;
    apiServer.use(
      http.get(
        '*/api/health',
        () => {
          failedChecks += 1;
          return HttpResponse.error();
        },
        { once: true },
      ),
    );
    await act(() =>
      result.current.client.refetchQueries({ queryKey: ACCOUNT_QUERY_KEYS.serverStatus }),
    );
    expect(failedChecks).toBe(1);
    expect(result.current.status.online).toBe(true);
  });

  it('goes offline at once when the first check fails', async () => {
    const { result } = renderStatus();
    await waitFor(() => expect(result.current.status.checking).toBe(false));
    expect(result.current.status.online).toBe(false);
  });
});
