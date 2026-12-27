import { expect, test } from '@playwright/test';

// A dialog taller than a phone's screen (W416): its card stays on the screen, the content scrolls
// inside it, and both the last button and the close button can be pressed.
test('the add-a-child dialog scrolls on a phone, down to its button', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/gallery/people-add-child');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  // The entrance animation changes the box, so ask until it rests.
  await expect
    .poll(async () => {
      const box = await dialog.boundingBox();
      return box !== null && box.y >= 23 && box.y + box.height <= 677;
    })
    .toBe(true);
  const submit = dialog.getByRole('button', { name: 'Add child', exact: true });
  await expect(submit).not.toBeInViewport();

  // As a finger or a wheel does it, not by script.
  await page.mouse.move(195, 350);
  await page.mouse.wheel(0, 3000);
  await expect(submit).toBeInViewport({ ratio: 1 });
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeInViewport({ ratio: 1 });
  await submit.click();
  await expect(dialog).toBeHidden();
});
