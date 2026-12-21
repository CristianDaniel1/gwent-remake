import type { MusicTrack } from '../interfaces/music';

/** Soundtrack tracks, played from YouTube. */
export const MUSIC_TRACKS: readonly [MusicTrack, ...MusicTrack[]] = [
  { id: 'Liqw2_5_4MI', title: 'Belleteyn Night' },
  { id: 'GKt_uBspT_g', title: 'The Nightingale' },
  { id: '8o-JI8VRyKo', title: 'Back On The Path' },
  { id: '2Isa4ugEbZI', title: "A Story You Won't Believe" },
  { id: 'M0sflDPa9zY', title: "Drink Up, There's More!" },
  { id: 'UI3EdZNHB78', title: 'Another Round For Everyone' },
  { id: '6U9gVpMHhiA', title: 'The Mandragora' },
];

/** Script that loads the YouTube player API. */
export const YOUTUBE_API_URL = 'https://www.youtube.com/iframe_api';

/** Host the player embeds from, without tracking cookies. */
export const YOUTUBE_HOST = 'https://www.youtube-nocookie.com';

/** Player state codes of the YouTube API that the music player reacts to. */
export const YOUTUBE_STATE = { ended: 0, playing: 1 } as const;

/** Width and height of the hidden player, in pixels: YouTube may refuse to play in smaller ones. */
export const YOUTUBE_PLAYER_SIZE = 200;
