import { SERVER_TAG } from '../constants/e2e.constants';
import { expect, test } from '../fixtures/test';
import { uniqueUsername } from '../helpers/accounts';

test.describe('Achievements', { tag: SERVER_TAG }, () => {
  test('shows the achievements and the statistics of a new account', async ({ page, account }) => {
    await account.open();
    const username = uniqueUsername('ach');
    await account.register(username);
    await expect(account.signedInAs(username)).toBeVisible();
    await page.getByRole('button', { name: 'Voltar ao menu' }).click();
    await page.getByRole('button', { name: 'Conquistas' }).click();

    await expect(
      page.getByRole('heading', { name: 'Conquistas e estatísticas', level: 1 }),
    ).toBeVisible();
    await expect(page.getByText(/^0 de \d+ conquistas$/)).toBeVisible();
    const veteran = page.getByRole('listitem', { name: 'Veterano do Norte' });
    await expect(veteran.getByText('0/5')).toBeVisible();

    await page.getByRole('tab', { name: 'Estatísticas' }).click();
    await expect(page.getByText('Nenhuma partida gravada ainda.')).toBeVisible();
  });
});
