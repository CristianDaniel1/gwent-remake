/** Where a campaign opponent stands for the player. */
export type OpponentStatus = 'beaten' | 'open' | 'locked';

/** Campaign progress kept in this browser (players without an account). */
export interface CampaignProgressState {
  /** Opponents beaten in this browser. */
  beaten: string[];
  /**
   * Records a win against an opponent.
   *
   * @param id - Campaign opponent id.
   */
  markBeaten(id: string): void;
}
