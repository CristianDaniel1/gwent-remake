import type { RoomView } from '@gwent/shared';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { EMOTE_DISPLAY_MS } from '../constants/emotes';
import { useOnlineStore } from '../store/online.store';
import { EmoteBubble } from './EmoteBubble';
import { EmoteMenu } from './EmoteMenu';

const ROOM: RoomView = {
  code: 'ABCDE',
  you: 'p1',
  status: 'playing',
  seats: {
    p1: { name: 'Geralt', connected: true, wantsRematch: false },
    p2: { name: 'Ciri', connected: true, wantsRematch: false },
  },
  spectators: 0,
  mutators: [],
  cardMode: 'free',
};

const initial = useOnlineStore.getState();
afterEach(() => {
  useOnlineStore.setState(initial, true);
  vi.useRealTimers();
});

describe('EmoteBubble', () => {
  it("shows the player's reaction and hides it after a while", () => {
    vi.useFakeTimers();
    useOnlineStore.setState({ emotes: { p1: null, p2: { emote: 'wellPlayed', seq: 1 } } });
    renderWithProviders(<EmoteBubble player="p2" position="top" name="Ciri" />);
    expect(screen.getByTestId('emote-top')).toHaveTextContent('Ciri: Boa jogada!');

    act(() => vi.advanceTimersByTime(EMOTE_DISPLAY_MS));
    expect(useOnlineStore.getState().emotes.p2).toBeNull();
  });

  it('shows nothing for a player who has not reacted', () => {
    renderWithProviders(<EmoteBubble player="p1" position="bottom" name="Geralt" />);
    expect(screen.getByTestId('emote-bottom')).toBeEmptyDOMElement();
  });
});

describe('online store emotes', () => {
  it('keeps a newer reaction when an older one expires', () => {
    useOnlineStore.setState({ emotes: { p1: { emote: 'hmm', seq: 2 }, p2: null } });
    useOnlineStore.getState().clearEmote('p1', 1);
    expect(useOnlineStore.getState().emotes.p1).toEqual({ emote: 'hmm', seq: 2 });
  });

  it("hides the opponent's reaction when muting and keeps the player's own", () => {
    useOnlineStore.setState({
      room: ROOM,
      emotes: { p1: { emote: 'hello', seq: 1 }, p2: { emote: 'oops', seq: 2 } },
    });
    useOnlineStore.getState().toggleOpponentMuted();
    const { emotes, opponentMuted } = useOnlineStore.getState();
    expect(opponentMuted).toBe(true);
    expect(emotes).toEqual({ p1: { emote: 'hello', seq: 1 }, p2: null });
  });
});

describe('EmoteMenu', () => {
  it('sends the chosen reaction and blocks the next one for a moment', async () => {
    const user = userEvent.setup();
    const sendEmote = vi.fn<typeof initial.sendEmote>().mockResolvedValue(true);
    useOnlineStore.setState({ sendEmote });
    renderWithProviders(<EmoteMenu />);

    await user.click(screen.getByRole('button', { name: 'Reações' }));
    await user.click(screen.getByRole('button', { name: 'Obrigado!' }));
    expect(sendEmote).toHaveBeenCalledWith('thanks');
    expect(screen.queryByRole('button', { name: 'Obrigado!' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reações' }));
    expect(screen.getByRole('button', { name: 'Olá!' })).toBeDisabled();
  });

  it('mutes the opponent from the menu', async () => {
    const user = userEvent.setup();
    renderWithProviders(<EmoteMenu />);
    await user.click(screen.getByRole('button', { name: 'Reações' }));
    await user.click(screen.getByRole('checkbox', { name: 'Silenciar oponente' }));
    expect(useOnlineStore.getState().opponentMuted).toBe(true);
  });

  it('closes the menu with Escape', async () => {
    const user = userEvent.setup();
    renderWithProviders(<EmoteMenu />);
    await user.click(screen.getByRole('button', { name: 'Reações' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('group', { name: 'Reações' })).not.toBeInTheDocument();
  });
});
