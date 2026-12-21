export interface MusicTrack {
  /** YouTube video id. */
  id: string;
  title: string;
}

export interface MusicState {
  /** Track played while no track is chosen. */
  shuffleTrackId: string;
  /** Moves to the track that follows the current one. */
  next(): void;
  /**
   * Chooses the track to play, keeping the current one playing when switching to shuffle.
   *
   * @param trackId - Track to play, or null to shuffle.
   */
  chooseTrack(trackId: string | null): void;
}

export interface YouTubePlayer {
  loadVideoById(videoId: string): void;
  cueVideoById(videoId: string): void;
  playVideo(): void;
  pauseVideo(): void;
  setVolume(volume: number): void;
  getPlayerState(): number;
  destroy(): void;
}

export interface YouTubePlayerEvent {
  data: number;
  target: YouTubePlayer;
}

export interface YouTubePlayerEvents {
  onReady(event: YouTubePlayerEvent): void;
  onStateChange(event: YouTubePlayerEvent): void;
  onError(event: YouTubePlayerEvent): void;
  onAutoplayBlocked(event: YouTubePlayerEvent): void;
}

export interface YouTubePlayerOptions {
  host: string;
  width: number;
  height: number;
  playerVars: Record<string, number>;
  events: YouTubePlayerEvents;
}

export interface YouTubeApi {
  Player: new (element: HTMLElement, options: YouTubePlayerOptions) => YouTubePlayer;
}
