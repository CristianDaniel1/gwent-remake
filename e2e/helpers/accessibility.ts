import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

/** Rules checked by the accessibility tests. */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/**
 * Rules left out: the badges on the cards (copies, strength) and the campaign numerals are visible
 * text that is not part of the button's name.
 */
const IGNORED_RULES = ['label-content-name-mismatch'];

/** Impacts that fail the accessibility tests. */
const BLOCKING_IMPACTS = new Set(['serious', 'critical']);

/**
 * Runs axe (WCAG 2.0 and 2.1, A and AA) on the current page.
 *
 * @param page - Page to check.
 * @returns One line per serious or critical violation; empty when there is none.
 */
export const seriousViolations = async (page: Page): Promise<string[]> => {
  const results = await new AxeBuilder({ page })
    .withTags(WCAG_TAGS)
    .disableRules(IGNORED_RULES)
    .analyze();
  return results.violations
    .filter((violation) => BLOCKING_IMPACTS.has(violation.impact ?? ''))
    .map((violation) => `${violation.id}: ${violation.nodes.length} node(s) — ${violation.help}`);
};
