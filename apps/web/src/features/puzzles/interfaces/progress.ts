export interface PuzzleProgressState {
  /** Ids of the puzzles the player has solved. */
  solved: string[];
  /**
   * Records a solved puzzle.
   *
   * @param id - Puzzle id.
   */
  markSolved(id: string): void;
}
