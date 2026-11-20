import type { Locator, Page } from '@playwright/test';

/** Daily challenge: the challenge of the day, the local progress and the match. */
export class DailyPage {
  readonly progress: Locator;
  readonly playButton: Locator;

  constructor(readonly page: Page) {
    this.progress = page.getByRole('status').filter({ hasText: /tentativas? hoje/ });
    this.playButton = page.getByRole('button', { name: 'Jogar o desafio' });
  }

  /** Opens the daily challenge from the main menu. */
  async openFromMenu() {
    await this.page.goto('/');
    await this.page.getByRole('button', { name: 'Desafio diário' }).click();
  }
}
