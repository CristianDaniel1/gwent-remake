import type { Page } from '@playwright/test';
import { MOBILE_TAG, SLOW_TAG } from '../constants/e2e.constants';
import { expect, test } from '../fixtures/test';
import { MatchPage } from '../pages/match.page';

const PAGES = ['/', '/deck-builder', '/campaign', '/daily'];

test.describe('Phone held upright', () => {
  test.use({ viewport: { width: 390, height: 664 }, hasTouch: true });

  test(
    'plays a whole match with the board filling the screen',
    { tag: SLOW_TAG },
    async ({ page }) => {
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
    },
  );

  test(
    'shows the selected card in a panel above the hand',
    { tag: MOBILE_TAG },
    async ({ page }) => {
      const match = new MatchPage(page);
      await match.open();
      await match.finishRedraw();
      await match.waitForMyTurn();

      await match.handCards.first().tap();
      const panel = page.getByRole('complementary', { name: 'Detalhes da carta' });
      await panel.getByRole('button', { name: 'Cancelar' }).tap();
      await expect(panel).toBeHidden();
    },
  );

  test('swipes the card carousel with a finger without picking a card', async ({ page }) => {
    const match = new MatchPage(page);
    await match.open();
    const dialog = page.getByRole('dialog');
    const centerCard = dialog.getByRole('button', { name: /^Trocar: / });
    const title = await dialog.getByRole('heading').innerText();
    await expect(dialog.getByRole('button', { name: 'Carta anterior' })).toBeDisabled();

    const touch = await page.context().newCDPSession(page);
    const y = 220;
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 260, y }],
    });
    for (let x = 250; x >= 110; x -= 10)
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });

    await expect(dialog.getByRole('button', { name: 'Carta anterior' })).toBeEnabled();
    await expect(centerCard).toBeInViewport({ ratio: 0.99 });
    await expect(dialog.getByRole('heading')).toHaveText(title);
  });

  for (const path of PAGES) {
    test(`fits ${path} to the width of the screen`, { tag: MOBILE_TAG }, async ({ page }) => {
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
      expect(overflowing).toEqual([]);
    });
  }
});

test.describe('Phone held sideways', () => {
  test.use({ viewport: { width: 844, height: 340 }, hasTouch: true });

  test('keeps the whole board inside the screen', { tag: MOBILE_TAG }, async ({ page }) => {
    const match = new MatchPage(page);
    await match.open();
    const stage = await page.locator('[data-stage]').boundingBox();
    expect(stage?.y).toBeGreaterThanOrEqual(-1);
    expect((stage?.y ?? 0) + (stage?.height ?? 0)).toBeLessThanOrEqual(341);
  });
});

test.describe('Full screen', () => {
  const expectFullScreen = (page: Page, expected: boolean) =>
    expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(expected);

  const enterAndLeave = async (page: Page) => {
    await page.getByRole('button', { name: 'Tela inteira', exact: true }).click();
    await expectFullScreen(page, true);
    await page.getByRole('button', { name: 'Sair da tela inteira' }).click();
    await expectFullScreen(page, false);
  };

  test('enters and leaves full screen from the menu', async ({ page }) => {
    await page.goto('/');
    await enterAndLeave(page);
  });

  test('enters and leaves full screen from the match', async ({ page, match }) => {
    await match.open();
    await match.finishRedraw();
    await enterAndLeave(page);
  });
});
