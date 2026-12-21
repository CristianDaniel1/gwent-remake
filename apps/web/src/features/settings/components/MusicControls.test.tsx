import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { MUSIC_TRACKS } from '../constants/music';
import type { MusicTrack } from '../interfaces/music';
import { useMusicStore } from '../store/music.store';
import { useSettingsStore } from '../store/settings.store';
import { MusicControls } from './MusicControls';
import { MusicTrackSelect } from './MusicTrackSelect';

const [first, second] = MUSIC_TRACKS as readonly [MusicTrack, MusicTrack];

afterEach(() => {
  useSettingsStore.getState().update({ music: false, musicTrack: null, musicVolume: 0.5 });
});

describe('MusicControls', () => {
  it('turns the music on and off and shows the track playing', async () => {
    const user = userEvent.setup();
    useMusicStore.getState().chooseTrack(first.id);
    renderWithProviders(<MusicControls />);

    await user.click(screen.getByRole('button', { name: 'Ativar música' }));
    expect(useSettingsStore.getState().music).toBe(true);
    expect(screen.getByText(first.title)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Desativar música' }));
    expect(useSettingsStore.getState().music).toBe(false);
  });

  it('changes the music volume', () => {
    useSettingsStore.getState().update({ music: true });
    renderWithProviders(<MusicControls />);

    fireEvent.change(screen.getByRole('slider', { name: 'Volume da música' }), {
      target: { value: '0.2' },
    });
    expect(useSettingsStore.getState().musicVolume).toBe(0.2);
  });

  it('shows the skipped track in the track choice of the settings', async () => {
    const user = userEvent.setup();
    useSettingsStore.getState().update({ music: true });
    useMusicStore.getState().chooseTrack(first.id);
    renderWithProviders(
      <>
        <MusicControls />
        <MusicTrackSelect />
      </>,
    );

    await user.click(screen.getByRole('button', { name: 'Próxima faixa' }));
    expect(screen.getByRole('combobox', { name: 'Faixa' })).toHaveValue(second.id);
    expect(screen.getByText(second.title, { selector: 'p' })).toBeInTheDocument();
  });
});
