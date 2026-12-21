import { expect, test } from '../fixtures/test';
import { MatchPage } from '../pages/match.page';

const PAGES = ['/', '/deck-builder', '/campaign', '/daily'];

test.describe('Phone held upright', () => {
  test.use({ viewport: { width: 390, height: 664 }, hasTouch: true });

  test('plays a whole match with the board filling the screen', async ({ page }) => {
    const match = new MatchPage(page);
    await match.open();
    await match.finishRedraw();
    await match.waitForMyTurn();

    const stage = await page.locator('[data-stage]').boundingBox();
    expect(stage?.width).toBeCloseTo(390, 0);
    expect(stage?.height).toBeCloseTo(664, 0);
    await expect(match.hand).toBeInViewport({ ratio: 0.99 });
    await expect(match.passButton).toBeInViewport({ ratio: 0.99 });

    await match.playWholeMatch();
    await expect(match.endScreen).toBeVisible();
  });

  test('shows the selected card in a panel above the hand', async ({ page }) => {
    const match = new MatchPage(page);
    await match.open();
    await match.finishRedraw();
    await match.waitForMyTurn();

    await match.handCards.first().tap();
    const panel = page.getByRole('complementary', { name: 'Detalhes da carta' });
    await panel.getByRole('button', { name: 'Cancelar' }).tap();
    await expect(panel).toBeHidden();
  });

  test('fits the pages to the width of the screen', async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path);
      const buttons = page.locator('[data-stage] button:visible');
      await expect(buttons.first()).toBeVisible();
      const overflowing = await buttons.evaluateAll((elements) =>
        elements
          .filter((element) => {
            const { left, right } = element.getBoundingClientRect();
            return left < -1 || right > window.innerWidth + 1;
          })
          .map((element) => element.ariaLabel ?? element.textContent),
      );
      expect(overflowing, path).toEqual([]);
    }
  });
});

test.describe('Phone held sideways', () => {
  test.use({ viewport: { width: 844, height: 340 }, hasTouch: true });

  test('keeps the whole board inside the screen', async ({ page }) => {
    const match = new MatchPage(page);
    await match.open();
    const stage = await page.locator('[data-stage]').boundingBox();
    expect(stage?.y).toBeGreaterThanOrEqual(-1);
    expect((stage?.y ?? 0) + (stage?.height ?? 0)).toBeLessThanOrEqual(341);
  });
});

test('enters and leaves full screen from the menu and from the match', async ({ page }) => {
  for (const path of ['/', '/game?seed=1']) {
    await page.goto(path);
    if (path !== '/') await new MatchPage(page).finishRedraw();
    await page.getByRole('button', { name: 'Tela inteira', exact: true }).click();
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
    await page.getByRole('button', { name: 'Sair da tela inteira' }).click();
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false);
  }
});
