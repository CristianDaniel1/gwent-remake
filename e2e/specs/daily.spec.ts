import { DAILY_TEST_NOW, SLOW_TAG } from '../constants/e2e.constants';
import { expect, test } from '../fixtures/test';

test.describe('Daily challenge', () => {
  test.beforeEach(async ({ page, daily }) => {
    await page.clock.setFixedTime(DAILY_TEST_NOW);
    await daily.openFromMenu();
  });

  test('shows the same challenge of the day to everyone', async ({ page, daily }) => {
    await expect(page.getByRole('heading', { name: 'Desafio diário' })).toBeVisible();
    await expect(page.getByText('19 de novembro de 2026')).toBeVisible();
    await expect(page.getByText('Líder: Foltest - Mestre do Cerco')).toBeVisible();
    await expect(page.getByText('Líder: Emhyr var Emreis - a Chama Branca')).toBeVisible();
    await expect(page.getByText('Clima persistente', { exact: true })).toBeVisible();
    await expect(daily.progress).toContainText('Tentativas hoje0');
  });

  test(
    'plays the challenge and counts the attempt',
    { tag: SLOW_TAG },
    async ({ page, daily, match }) => {
      await daily.playButton.click();
      await expect(match.rules).toHaveText([/^Clima persistente/]);
      await match.playWholeMatch();
      await expect(match.endScreen.getByText(/Margem|Só vitórias entram no ranking/)).toBeVisible();

      await page.getByRole('button', { name: 'Voltar ao desafio' }).click();
      await expect(daily.progress).toContainText('Tentativas hoje1');
    },
  );
});
