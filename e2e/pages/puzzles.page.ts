import type { Locator, Page } from '@playwright/test';

/** Puzzles: the list with the progress and the puzzle being played. */
export class PuzzlesPage {
  readonly progress: Locator;
  readonly briefing: Locator;
  readonly endScreen: Locator;

  constructor(readonly page: Page) {
    this.progress = page.getByText(/^\d+ de \d+ resolvidos$/);
    this.briefing = page.getByRole('region', { name: 'Objetivo do quebra-cabeça' });
    this.endScreen = page.getByRole('dialog', { name: /Vitória|Derrota|Empate/ });
  }

  /** Opens the puzzle list from the main menu. */
  async openFromMenu() {
    await this.page.goto('/');
    await this.page.getByRole('button', { name: 'Quebra-cabeças' }).click();
  }

  /**
   * Opens a puzzle from the list.
   *
   * @param title - Puzzle title as shown on screen.
   */
  async open(title: string) {
    await this.page.getByRole('button', { name: new RegExp(`^${title} \\(`) }).click();
  }
}
