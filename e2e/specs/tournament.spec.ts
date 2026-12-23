import { SERVER_TAG } from '../constants/e2e.constants';
import { expect, test } from '../fixtures/test';

test.describe('Tournament', { tag: SERVER_TAG }, () => {
  test('two accounts join a tournament by code and meet in its match', async ({
    openAccountPlayer,
  }) => {
    const [host, friend] = await Promise.all([
      openAccountPlayer('host'),
      openAccountPlayer('friend'),
    ]);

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

    await expect(host.match.finishRedrawButton).toBeVisible();
    await expect(friend.match.finishRedrawButton).toBeVisible();
  });
});
