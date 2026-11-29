import { FAILED_REQUEST_ERRORS, SERVER_TAG, SLOW_TAG } from '../constants/e2e.constants';
import { expect, test } from '../fixtures/test';
import { uniqueUsername } from '../helpers/accounts';
import { AccountPage } from '../pages/account.page';
import { MatchPage } from '../pages/match.page';

test.describe('Account', { tag: SERVER_TAG }, () => {
  test('creates an account, signs out and signs back in', async ({ page, account }) => {
    const username = uniqueUsername('acc');
    await page.goto('/');
    await page.getByRole('button', { name: 'Jogar online' }).click();
    await page.getByRole('button', { name: 'Conta' }).click();
    await account.register(username);
    await expect(account.signedInAs(username)).toBeVisible();

    await page.reload();
    await expect(account.signedInAs(username)).toBeVisible();

    await account.signOutButton.click();
    await expect(account.username).toBeVisible();
    await account.signIn(username.toUpperCase());
    await expect(account.signedInAs(username)).toBeVisible();
  });

  test.describe('refused requests', () => {
    test.use({ allowedConsoleErrors: FAILED_REQUEST_ERRORS });

    test('refuses a wrong password and a username that is taken', async ({ page, account }) => {
      const username = uniqueUsername('dup');
      await account.open();
      await account.register(username);
      await expect(account.signedInAs(username)).toBeVisible();
      await account.signOutButton.click();

      await account.signIn(username, 'not-the-password');
      await expect(account.error).toHaveText('Nome de usuário ou senha incorretos.');

      await account.register(username);
      await expect(account.error).toHaveText('Esse nome de usuário já existe.');
      await expect(page).toHaveURL(/\/account$/);
    });
  });

  test('plays online with the account name', async ({ page, account, openPlayer }) => {
    const username = uniqueUsername('onl');
    await account.open();
    await account.register(username);
    await expect(account.signedInAs(username)).toBeVisible();
    await page.goto('/online');
    await expect(page.getByText(`Conectado como ${username}`)).toBeVisible();
    await expect(page.getByLabel('Seu nome')).toHaveCount(0);
    await page.getByRole('button', { name: 'Criar sala' }).click();
    const code = ((await page.getByLabel('Código da sala').textContent()) ?? '').trim();

    const guest = await openPlayer('Ciri');
    await guest.lobby.joinRoom(code);
    await expect(guest.page.getByRole('region', { name: username })).toBeVisible();
  });

  test(
    'records an online match between two accounts in the history of both',
    { tag: SLOW_TAG },
    async ({ browser }) => {
      test.slow();
      const players = await Promise.all(
        ['host', 'guest'].map(async (role) => {
          const context = await browser.newContext();
          const page = await context.newPage();
          const username = uniqueUsername(role);
          const account = new AccountPage(page);
          await account.open();
          await account.register(username);
          await expect(account.signedInAs(username)).toBeVisible();
          await page.goto('/online');
          return { context, page, username, match: new MatchPage(page) };
        }),
      );
      const [host, guest] = players;
      if (!host || !guest) throw new Error('missing players');

      await host.page.getByRole('button', { name: 'Criar sala' }).click();
      const code = ((await host.page.getByLabel('Código da sala').textContent()) ?? '').trim();
      await guest.page.getByLabel('Código do amigo').fill(code);
      await guest.page.getByRole('button', { name: 'Entrar' }).click();
      await Promise.all([host.match.playWholeMatch(), guest.match.playWholeMatch()]);

      for (const player of players) {
        const opponent = player === host ? guest : host;
        await player.page.goto('/history');
        await expect(player.page.getByRole('row')).toHaveCount(2);
        await expect(player.page.getByRole('cell', { name: opponent.username })).toBeVisible();
        await player.context.close();
      }
    },
  );
});
