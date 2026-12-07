// The accessibility pass of the web panel, kept as a test: axe checks every main screen of the
// gallery (mock data) against WCAG 2.1 A and AA, colour contrast included (docs/DESIGN.md).
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { main } from './screens';

const paths = [...new Set(main.map((shot) => shot.path.split('#')[0] ?? shot.path))];

test.describe('accessibility', () => {
  for (const path of paths) {
    test(path, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const found = results.violations.map(
        (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
      );
      expect(found).toEqual([]);
    });
  }
});
