import { SERVER_TAG } from '../constants/e2e.constants';
import { expect, test } from '../fixtures/test';
import { uniqueUsername } from '../helpers/accounts';
import { AccountPage } from '../pages/account.page';
import { MatchPage } from '../pages/match.page';

test.describe('Tournament', { tag: SERVER_TAG }, () => {
  test('two accounts join a tournament by code and meet in its match', async ({ browser }) => {
    const players = await Promise.all(
      ['host', 'friend'].map(async (role) => {
        const context = await browser.newContext();
        const page = await context.newPage();
        const username = uniqueUsername(role);
        const account = new AccountPage(page);
        await account.open();
        await account.register(username);
        await expect(account.signedInAs(username)).toBeVisible();
        return { context, page, username, match: new MatchPage(page) };
      }),
    );
    const [host, friend] = players;
    if (!host || !friend) throw new Error('missing players');

    await host.page.goto('/tournaments');
    await host.page.getByLabel('Nome').fill('Copa de Kaer Morhen');
    await host.page.getByRole('button', { name: 'Criar torneio' }).click();
    await expect(host.page.getByRole('heading', { name: 'Copa de Kaer Morhen' })).toBeVisible();
    const code = (await host.page.getByText(/^Código \w{5}/).innerText()).slice(7, 12);

    await friend.page.goto('/tournaments');
    await friend.page.getByLabel('Código').fill(code.toLowerCase());
    await friend.page.getByRole('button', { name: 'Abrir' }).click();
    await friend.page.getByRole('button', { name: 'Participar' }).click();
    await expect(host.page.getByText('2 de 4 jogadores')).toBeVisible();

    await host.page.getByRole('button', { name: 'Começar o torneio' }).click();
    await expect(host.page.getByRole('region', { name: 'Final' })).toBeVisible();

    await friend.page.getByRole('button', { name: 'Jogar a partida' }).click();
    await expect(friend.page.getByText(/^Aguardando .+ na sala…$/)).toBeVisible();
    await host.page.getByRole('button', { name: 'Jogar a partida' }).click();

    for (const player of players) {
      await expect(player.match.finishRedrawButton).toBeVisible();
      await player.context.close();
    }
  });
});
