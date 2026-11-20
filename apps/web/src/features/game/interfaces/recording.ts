export type RecordingStatus = 'idle' | 'saving' | 'saved' | 'offline' | 'noProfile' | 'error';

/** How sending a match to the history went, and the card the win gave. */
export interface MatchRecording {
  status: RecordingStatus;
  /** Card the win added to the collection, once the server answered. */
  reward?: number | undefined;
}
