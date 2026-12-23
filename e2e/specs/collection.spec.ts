import { SERVER_TAG } from '../constants/e2e.constants';
import { expect, test } from '../fixtures/test';
import { signUp } from '../helpers/accounts';

/** Longest wait for the cards of the account to load, in milliseconds. */
const COLLECTION_TIMEOUT_MS = 30_000;

test.describe('Collection', { tag: SERVER_TAG }, () => {
  test.beforeEach(async ({ page }) => {
    await signUp(page, 'col');
  });

  test('shows the reward track of each faction for a new account', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Jogar online' }).click();
    await page.getByRole('button', { name: 'Coleção' }).click();

    await expect(page.getByRole('heading', { name: 'Coleção', level: 1 })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Reinos do Norte' })).toBeVisible();
    await page.getByRole('tab', { name: 'Trilhas e recompensas' }).click();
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

  test('limits the deck builder to the cards of the account', async ({ page, deckBuilder }) => {
    await deckBuilder.open();
    const pool = page.getByRole('region', { name: 'Coleção de cartas' });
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
    await expect(async () => {
      const ownedCopies = await copiesOffered();
      expect(ownedCopies).toBeGreaterThan(0);
      expect(ownedCopies).toBeLessThan(everyCopy);
    }).toPass({ timeout: COLLECTION_TIMEOUT_MS });
  });
});
