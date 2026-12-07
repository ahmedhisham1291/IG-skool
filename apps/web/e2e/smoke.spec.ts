import { expect, test } from '@playwright/test';

test.describe('sign-in page', () => {
  test('renders under a strict nonce CSP with the security headers', async ({ page }) => {
    const violations: string[] = [];
    page.on('console', (message) => {
      if (/Content Security Policy|Refused to/i.test(message.text()))
        violations.push(message.text());
    });

    const response = await page.goto('/sign-in');
    expect(response?.status()).toBe(200);
    const headers = response?.headers() ?? {};
    const csp = headers['content-security-policy'] ?? '';
    expect(csp).toMatch(/script-src 'self' 'nonce-[A-Za-z0-9+/=]+' 'strict-dynamic'/);
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).toContain("frame-ancestors 'none'");
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-robots-tag']).toContain('noindex');
    expect(headers['strict-transport-security']).toContain('max-age=');
    expect(headers['x-powered-by']).toBeUndefined();

    await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible();
    await expect(page.getByLabel('Email')).toHaveAttribute('autocomplete', 'username');
    await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute(
      'autocomplete',
      'current-password',
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);

    // The form checks itself in the browser: proves the page hydrated under the CSP.
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Enter your email.')).toBeVisible();
    await page.getByLabel('Email').fill('not-an-email');
    await page.getByLabel('Email').blur();
    await expect(page.getByText('Enter an email like name@school.com.')).toBeVisible();

    expect(violations).toEqual([]);
  });

  test('gives each new response a new nonce', async ({ request }) => {
    const a = (await request.get('/sign-in')).headers()['content-security-policy'];
    const b = (await request.get('/sign-in')).headers()['content-security-policy'];
    expect(a).not.toEqual(b);
  });
});

test.describe('route guards', () => {
  for (const path of ['/admin/content', '/admin/people', '/teacher/classes']) {
    test(`${path} sends a visitor without a session to sign-in`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(`/sign-in?next=${encodeURIComponent(path)}`);
      await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible();
    });
  }

  for (const path of ['/', '/sign-in/verify', '/sign-in/setup', '/set-password']) {
    test(`${path} goes to plain sign-in without a session`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL('/sign-in');
    });
  }

  test('a forged session cookie does not open the panel', async ({ page, context, baseURL }) => {
    await context.addCookies([
      { name: 'sb-127-auth-token', value: 'base64-eyJmb3JnZWQiOnRydWV9', url: baseURL },
      { name: 'igs_seen', value: String(Date.now()), url: baseURL },
    ]);
    await page.goto('/admin/content');
    await expect(page).toHaveURL(/\/sign-in/);
  });
});

test.describe('legal pages', () => {
  for (const [path, title] of [
    ['/privacy', 'Privacy policy'],
    ['/terms', 'Terms of use'],
  ] as const) {
    test(`${path} opens without a session and says it is a draft`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await expect(page.getByText('Draft for legal review')).toBeVisible();
    });
  }

  test('sign-in links to both pages', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByRole('link', { name: 'Privacy policy' }).click();
    await expect(page).toHaveURL('/privacy');
    await page.getByRole('link', { name: 'Terms of use' }).click();
    await expect(page).toHaveURL('/terms');
  });
});
