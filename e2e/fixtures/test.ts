import { test as base, expect, type BrowserContext, type Page } from '@playwright/test';
import { SLOW_TAG, SLOW_TEST_TIMEOUT_MS } from '../constants/e2e.constants';
import { uniqueUsername } from '../helpers/accounts';
import { trackPageErrors } from '../helpers/page-errors';
import { AccountPage } from '../pages/account.page';
import { DailyPage } from '../pages/daily.page';
import { DeckBuilderPage } from '../pages/deck-builder.page';
import { HistoryPage } from '../pages/history.page';
import { LobbyPage } from '../pages/lobby.page';
import { MatchPage } from '../pages/match.page';
import { ReplayPage } from '../pages/replay.page';

/** A player with a browser of their own, for multiplayer tests. */
export interface Player {
  /** Name shown to the others, unique in the run (rooms of other tests share the server). */
  name: string;
  page: Page;
  lobby: LobbyPage;
  match: MatchPage;
}

interface Fixtures {
  /** Pattern of the console errors a test expects (e.g. a mocked server failure); any other fails it. */
  allowedConsoleErrors: RegExp | null;
  /** Fails the test when the page threw or logged an unexpected console error. */
  failOnPageErrors: void;
  /** Gives the tests tagged @slow the time a whole match needs. */
  slowTestTimeout: void;
  /** Opens a page in a browser of its own, checked for page errors and closed after the test. */
  openIsolatedPage: () => Promise<Page>;
  /** Opens another browser in the online lobby, closed after the test. */
  openPlayer: (name: string) => Promise<Player>;
  /** Opens another browser signed in to a new account, closed after the test. */
  openAccountPlayer: (usernamePrefix: string) => Promise<Player>;
  match: MatchPage;
  deckBuilder: DeckBuilderPage;
  history: HistoryPage;
  replay: ReplayPage;
  daily: DailyPage;
  account: AccountPage;
}

export const test = base.extend<Fixtures>({
  allowedConsoleErrors: [null, { option: true }],

  failOnPageErrors: [
    async ({ page, allowedConsoleErrors }, use) => {
      const errors = trackPageErrors(page, allowedConsoleErrors);
      await use();
      expect(errors, 'page errors').toEqual([]);
    },
    { auto: true },
  ],

  slowTestTimeout: [
    // eslint-disable-next-line no-empty-pattern
    async ({}, use, testInfo) => {
      if (testInfo.tags.includes(SLOW_TAG)) testInfo.setTimeout(SLOW_TEST_TIMEOUT_MS);
      await use();
    },
    { auto: true },
  ],

  openIsolatedPage: async ({ browser, allowedConsoleErrors }, use) => {
    const contexts: BrowserContext[] = [];
    const errorsByPage: string[][] = [];
    await use(async () => {
      const context = await browser.newContext();
      contexts.push(context);
      const page = await context.newPage();
      errorsByPage.push(trackPageErrors(page, allowedConsoleErrors));
      return page;
    });
    for (const context of contexts) await context.close();
    expect(errorsByPage.flat(), 'page errors of the other players').toEqual([]);
  },

  openPlayer: async ({ openIsolatedPage }, use, testInfo) => {
    await use(async (baseName) => {
      const name = `${baseName} ${testInfo.workerIndex}-${testInfo.repeatEachIndex}`;
      const page = await openIsolatedPage();
      const lobby = new LobbyPage(page);
      await lobby.open(name);
      return { name, page, lobby, match: new MatchPage(page) };
    });
  },

  openAccountPlayer: async ({ openIsolatedPage }, use) => {
    await use(async (usernamePrefix) => {
      const name = uniqueUsername(usernamePrefix);
      const page = await openIsolatedPage();
      const account = new AccountPage(page);
      await account.open();
      await account.register(name);
      await expect(account.signedInAs(name)).toBeVisible();
      return { name, page, lobby: new LobbyPage(page), match: new MatchPage(page) };
    });
  },

  match: async ({ page }, use) => {
    await use(new MatchPage(page));
  },

  account: async ({ page }, use) => {
    await use(new AccountPage(page));
  },

  deckBuilder: async ({ page }, use) => {
    await use(new DeckBuilderPage(page));
  },

  history: async ({ page }, use) => {
    await use(new HistoryPage(page));
  },

  replay: async ({ page }, use) => {
    await use(new ReplayPage(page));
  },

  daily: async ({ page }, use) => {
    await use(new DailyPage(page));
  },
});

export { expect };
