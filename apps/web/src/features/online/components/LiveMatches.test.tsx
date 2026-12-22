import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { useOnlineStore } from '../store/online.store';
import { LiveMatches } from './LiveMatches';

const initial = useOnlineStore.getState();
afterEach(() => useOnlineStore.setState(initial, true));

describe('LiveMatches', () => {
  it('tells a failed request apart from having no live matches', async () => {
    useOnlineStore.setState({ liveRooms: () => Promise.reject(new Error('timed out')) });
    renderWithProviders(<LiveMatches disabled={false} />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('Nenhuma partida acontecendo agora.')).not.toBeInTheDocument();
  });

  it('says when nobody is playing', async () => {
    useOnlineStore.setState({ liveRooms: vi.fn().mockResolvedValue([]) });
    renderWithProviders(<LiveMatches disabled={false} />);
    expect(await screen.findByText('Nenhuma partida acontecendo agora.')).toBeInTheDocument();
  });
});
