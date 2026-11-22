export type RecordingStatus = 'idle' | 'saving' | 'saved' | 'offline' | 'noProfile' | 'error';

/** How sending a match to the history went, the card the win gave and the achievements unlocked. */
export interface MatchRecording {
  status: RecordingStatus;
  /** Card the win added to the collection, once the server answered. */
  reward?: number | undefined;
  /** Hero the first win against a campaign opponent gave. */
  campaignReward?: number | undefined;
  /** Achievements the match unlocked, once the server answered. */
  achievements: string[];
}
