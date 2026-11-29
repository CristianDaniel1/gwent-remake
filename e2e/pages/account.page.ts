import type { Locator, Page } from '@playwright/test';
import { E2E_PASSWORD } from '../constants/e2e.constants';

/** Account form (sign in or create an account), on the account page or inside a server window. */
export class AccountPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly signInButton: Locator;
  readonly signOutButton: Locator;
  readonly error: Locator;

  constructor(readonly page: Page) {
    this.username = page.getByLabel('Nome de usuário');
    this.password = page.getByLabel('Senha', { exact: true });
    this.signInButton = page.getByRole('button', { name: 'Entrar', exact: true });
    this.signOutButton = page.getByRole('button', { name: 'Sair da conta' });
    this.error = page.getByRole('alert');
  }

  async open() {
    await this.page.goto('/account');
  }

  /**
   * Heading with the name of the signed-in account on the account page.
   *
   * @param name - Account name.
   * @returns The locator of the heading.
   */
  signedInAs(name: string): Locator {
    return this.page.getByRole('heading', { name, exact: true });
  }

  /**
   * Creates an account with the form on screen.
   *
   * @param username - Login name.
   * @param password - Password.
   */
  async register(username: string, password = E2E_PASSWORD) {
    await this.page.getByRole('button', { name: 'Ainda não tem conta? Criar uma' }).click();
    await this.username.fill(username);
    await this.password.fill(password);
    await this.page.getByRole('button', { name: 'Criar conta', exact: true }).click();
  }

  /**
   * Signs in with the form on screen.
   *
   * @param username - Login name.
   * @param password - Password.
   */
  async signIn(username: string, password = E2E_PASSWORD) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.signInButton.click();
  }
}
