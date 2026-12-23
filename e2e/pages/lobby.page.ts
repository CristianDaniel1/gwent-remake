import { expect, type Locator, type Page } from '@playwright/test';

/** Online lobby: rooms by code, quick match and the list of live matches. */
export class LobbyPage {
  readonly roomCode: Locator;
  readonly searching: Locator;
  readonly quickMatchButton: Locator;

  constructor(readonly page: Page) {
    this.roomCode = page.getByLabel('Código da sala');
    this.searching = page.getByText('Procurando um oponente…');
    this.quickMatchButton = page.getByRole('button', { name: 'Procurar partida' });
  }

  /**
   * Finds the error of the last request (unknown room, full room…). The list of live matches can
   * show an alert of its own at the same time.
   *
   * @param message - Error text as shown on screen.
   * @returns The locator of the alert.
   */
  error(message: string): Locator {
    return this.page.getByRole('alert').filter({ hasText: message });
  }

  /** Stops searching for an opponent. */
  async cancelSearch() {
    await this.page.getByRole('button', { name: 'Cancelar' }).click();
  }

  /**
   * Opens the lobby, with the player's name filled in when given.
   *
   * @param name - Player name shown to the opponent; omit it for a signed-in account.
   */
  async open(name?: string) {
    await this.page.goto('/online');
    if (name) await this.page.getByLabel('Seu nome').fill(name);
  }

  /**
   * Creates a room and waits for its code.
   *
   * @param mutators - Names of the room rules to turn on, as shown on screen.
   * @returns The room code to share.
   */
  async createRoom(mutators: string[] = []): Promise<string> {
    if (mutators.length) await this.chooseRoomRules(mutators);
    await this.page.getByRole('button', { name: 'Criar sala' }).click();
    const code = (await this.roomCode.textContent()) ?? '';
    return code.trim();
  }

  /**
   * Turns on rules for the room the player will create.
   *
   * @param mutators - Names of the rules, as shown on screen.
   */
  async chooseRoomRules(mutators: string[]) {
    await this.page.getByRole('button', { name: 'Regras da sala' }).click();
    const dialog = this.page.getByRole('dialog', { name: 'Regras da sala' });
    for (const mutator of mutators) await dialog.getByRole('checkbox', { name: mutator }).check();
    await dialog.getByRole('button', { name: 'Fechar' }).click();
    await expect(dialog).toBeHidden();
  }

  /**
   * Enters a friend's room.
   *
   * @param code - Room code.
   */
  async joinRoom(code: string) {
    await this.page.getByLabel('Código do amigo').fill(code);
    await this.page.getByRole('button', { name: 'Entrar' }).click();
  }

  /** Enters the quick match queue. */
  async quickMatch() {
    await this.quickMatchButton.click();
  }

  /**
   * Watches a live match from the lobby list.
   *
   * @param hostName - Name of the player in the first seat.
   * @param guestName - Name of the player in the second seat.
   */
  async watch(hostName: string, guestName: string) {
    await this.page.getByRole('button', { name: `Assistir ${hostName} × ${guestName}` }).click();
  }
}
