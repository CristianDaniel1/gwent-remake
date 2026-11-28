import { SERVER_TAG, TURN_TIMEOUT_MS } from '../constants/e2e.constants';
import { expect, test } from '../fixtures/test';
import { uniqueUsername } from '../helpers/accounts';

test.describe('Collection', { tag: SERVER_TAG }, () => {
  test('shows the reward track of each faction for a new account', async ({ page, account }) => {
    await account.open();
    const username = uniqueUsername('col');
    await account.register(username);
    await expect(account.signedInAs(username)).toBeVisible();
    await page.getByRole('button', { name: 'Voltar ao menu' }).click();
    await page.getByRole('button', { name: 'Minhas cartas' }).click();

    await expect(page.getByRole('heading', { name: 'Minhas cartas', level: 1 })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Reinos do Norte' })).toBeVisible();
    await page.getByRole('tab', { name: 'Coleção completa' }).click();
    for (const faction of [
      'Reinos do Norte',
      'Império de Nilfgaard',
      'Monstros',
      "Scoia'tael",
      'Skellige',
    ]) {
      const track = page.getByRole('region', { name: faction });
      await expect(track.getByText('Próxima carta')).toBeVisible();
    }
    await expect(page.getByText(/^\d+ de \d+ cartas$/)).toBeVisible();
  });

  test('limits the deck builder to the cards of the account', async ({
    page,
    account,
    deckBuilder,
  }) => {
    await account.open();
    const username = uniqueUsername('cmode');
    await account.register(username);
    await expect(account.signedInAs(username)).toBeVisible();
    await deckBuilder.open();
    const pool = page.getByRole('region', { name: 'Coleção de Cartas' });
    const copiesOffered = async () => {
      const labels = await pool.getByText(/^x\d+$/).allInnerTexts();
      return labels.reduce((total, label) => total + Number(label.slice(1)), 0);
    };
    await expect(pool.getByText(/^x\d+$/).first()).toBeVisible();
    const everyCopy = await copiesOffered();

    await page.getByRole('button', { name: 'Opções da partida' }).click();
    await page.getByRole('radio', { name: 'Minha coleção' }).click();
    await page.getByRole('button', { name: 'Fechar' }).click();

    await expect(page.getByText(/· Minha coleção/)).toBeVisible();
    await expect.poll(copiesOffered, { timeout: TURN_TIMEOUT_MS }).toBeLessThan(everyCopy);
  });
});
