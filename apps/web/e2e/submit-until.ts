import { expect, type Page } from '@playwright/test';

/** A click on a button that is busy, or that the next page has replaced, is given up after this. */
const CLICK_MS = 1000;
/** `done` waits for seconds; one that holds already says so within this. */
const PEEK_MS = 250;

/** Whether `done` holds now. */
function holds(done: () => Promise<void>): Promise<boolean> {
  const asked = done().then(
    () => true,
    () => false,
  );
  return Promise.race([
    asked,
    new Promise<false>((resolve) => setTimeout(() => resolve(false), PEEK_MS)),
  ]);
}

/**
 * Press a sign-in family form's button until the Turnstile pass lets it through. An answer slower
 * than `done` waits is waited for, not clicked over: a busy or replaced button is left alone and
 * `done` is asked again.
 */
export async function submitUntil(page: Page, button: string, done: () => Promise<void>) {
  const press = () => page.getByRole('button', { name: button }).click({ timeout: CLICK_MS });
  let pressed = false;
  await expect(async () => {
    if (pressed && (await holds(done))) return;
    try {
      await press();
      pressed = true;
    } catch (error) {
      // Before the first press there is no answer to wait for.
      if (!pressed) throw error;
    }
    await done();
  }).toPass({ timeout: 30_000 });
}
