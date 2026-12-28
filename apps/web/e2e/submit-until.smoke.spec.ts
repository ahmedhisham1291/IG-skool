// The helper of the live flows on a stand-in page: a form whose server is slow to answer.
import { expect, test } from '@playwright/test';

import { submitUntil } from './submit-until';

/** The button is disabled while the answer is on its way; the code field then replaces it. */
const form = (answerMs: number) => `
  <button>Send code</button>
  <script>
    const button = document.querySelector('button');
    let presses = 0;
    button.addEventListener('click', () => {
      document.title = String(++presses);
      button.disabled = true;
      setTimeout(() => {
        button.outerHTML = '<label>6-digit code <input></label>';
      }, ${answerMs});
    });
  </script>`;

for (const answerMs of [500, 3500, 7000]) {
  test(`waits for an answer that takes ${answerMs} ms and presses once`, async ({ page }) => {
    await page.setContent(form(answerMs));
    await submitUntil(page, 'Send code', () =>
      expect(page.getByLabel('6-digit code')).toBeVisible({ timeout: 3000 }),
    );
    await expect(page).toHaveTitle('1');
  });
}
