export interface TutorialProgressState {
  /** Ids of the lessons the player has finished. */
  finished: string[];
  /**
   * Records a finished lesson.
   *
   * @param id - Lesson id.
   */
  markFinished(id: string): void;
}
