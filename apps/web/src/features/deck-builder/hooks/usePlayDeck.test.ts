import { waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useSettingsStore } from '@/features/settings';
import { mockSignedIn, mockSignedOut } from '@/test/account';
import { renderHookWithProviders } from '@/test/render';
import { useDecksStore } from '../store/decks.store';
import { usePlayDeck } from './usePlayDeck';

const initial = useDecksStore.getState();

beforeEach(() => useDecksStore.setState(initial, true));
afterEach(() => {
  useSettingsStore.getState().update({ cardMode: 'free' });
  localStorage.clear();
});

describe('usePlayDeck', () => {
  it('uses the free deck even when the campaign left the collection deck being edited', () => {
    useDecksStore.getState().setPool('owned');
    const { result } = renderHookWithProviders(() => usePlayDeck());
    expect(result.current).toBe(useDecksStore.getState().decks.realms);
  });

  it('uses the collection deck when that mode is chosen by a signed-in player', async () => {
    mockSignedIn();
    useSettingsStore.getState().update({ cardMode: 'collection' });
    const { result } = renderHookWithProviders(() => usePlayDeck());
    await waitFor(() => expect(result.current).toBe(useDecksStore.getState().ownedDecks.realms));
  });

  it('keeps the free deck in the collection mode while nobody is signed in', () => {
    mockSignedOut();
    useSettingsStore.getState().update({ cardMode: 'collection' });
    const { result } = renderHookWithProviders(() => usePlayDeck());
    expect(result.current).toBe(useDecksStore.getState().decks.realms);
  });
});
