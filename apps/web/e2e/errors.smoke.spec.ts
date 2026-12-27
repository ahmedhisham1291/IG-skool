import { spawn, type ChildProcess } from 'node:child_process';
import { createServer, type Server } from 'node:http';

import { expect, test, type Page } from '@playwright/test';

// The two errors a parent met in production on 27 December 2026 (docs/adr/0138), end to end: the
// built website against a stand-in for Supabase, on this machine only. The smoke build names a
// local Supabase that does not run (ci.yml, `web-build`): the stand-in listens at its address.

const API_PORT = 24321;
const WEB_PORT = 3191;
const WEB = `http://127.0.0.1:${WEB_PORT}`;

let api: Server;
let web: ChildProcess;
let log = '';

/** Auth refuses the robot check because our secret is wrong; no function exists yet. */
function answer(url: string): [status: number, body: object] {
  if (url.startsWith('/auth/v1/token')) {
    const msg = 'captcha protection: request disallowed (invalid-input-secret)';
    return [400, { code: 400, error_code: 'captcha_failed', msg }];
  }
  return [404, { code: 'NOT_FOUND', message: 'Requested function was not found' }];
}

test.beforeAll(async () => {
  test.setTimeout(90_000);
  api = createServer((request, response) => {
    const [status, body] = answer(request.url ?? '');
    response.writeHead(status, { 'content-type': 'application/json' });
    response.end(JSON.stringify(body));
  });
  await new Promise<void>((done) => api.listen(API_PORT, '127.0.0.1', done));
  const next = ['node_modules/next/dist/bin/next', 'start', '-p', `${WEB_PORT}`, '-H', '127.0.0.1'];
  web = spawn(process.execPath, next, {
    env: {
      ...process.env,
      PARENT_WEB: 'on',
    },
  });
  web.stdout?.on('data', (chunk) => (log += String(chunk)));
  web.stderr?.on('data', (chunk) => (log += String(chunk)));
  const up = () =>
    fetch(`${WEB}/sign-in`).then(
      (r) => r.status,
      () => 0,
    );
  await expect.poll(up, { timeout: 60_000 }).toBe(200);
});

test.afterAll(async () => {
  web.kill();
  await new Promise((done) => api.close(done));
});

/** The code on the page, which must also be in the server's log, with nothing of the cause. */
async function codeOn(page: Page, code: string): Promise<void> {
  const shown = await page.getByText(/^Code: /).textContent();
  expect(shown).toMatch(new RegExp(`^Code: ${code}-[A-Z]{6}$`));
  const ref = shown?.slice(-6) ?? '';
  await expect.poll(() => log).toContain(ref);
  await expect(page.locator('body')).not.toContainText(/captcha|secret|NOT_FOUND/i);
  expect(log).not.toContain('mona@example.com');
}

test('a sign-up whose function is not on the server yet says so, with a code', async ({ page }) => {
  await page.goto(`${WEB}/sign-up`);
  await page.getByLabel('Email').fill('mona@example.com');
  await page.getByLabel('Password', { exact: true }).fill('Tall green river boats!');
  await page.getByLabel('Repeat password').fill('Tall green river boats!');
  await page.getByRole('button', { name: 'Create account' }).click();
  const alert = page.getByRole('alert').filter({ hasText: 'Code:' });
  await expect(alert).toContainText('Our sign-up service is being updated.');
  await expect(alert).toContainText('support@ig-skool.com');
  await codeOn(page, 'SU-201');
});

test('a robot check with a wrong secret of ours does not ask to try again', async ({ page }) => {
  await page.goto(`${WEB}/sign-in`);
  await page.getByLabel('Email').fill('mona@example.com');
  await page.getByLabel('Password', { exact: true }).fill('any words at all');
  await page.getByRole('button', { name: 'Sign in' }).click();
  const alert = page.getByRole('alert').filter({ hasText: 'Code:' });
  await expect(alert).toContainText('The problem is on our side');
  await expect(alert).toContainText('trying again will not help right now');
  await codeOn(page, 'RC-201');
});
