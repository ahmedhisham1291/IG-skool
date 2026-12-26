import { readFileSync } from 'node:fs';
import { join } from 'node:path';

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
  for (const path of ['/admin/content', '/admin/people', '/teacher/classes', '/family']) {
    test(`${path} sends a visitor without a session to sign-in`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(`/sign-in?next=${encodeURIComponent(path)}`);
      await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible();
    });
  }

  // The front page and parent accounts are off without PARENT_WEB (docs/adr/0122).
  for (const path of [
    '/',
    '/sign-up',
    '/sign-up/confirm',
    '/sign-in/verify',
    '/sign-in/setup',
    '/set-password',
  ]) {
    test(`${path} goes to plain sign-in without a session`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL('/sign-in');
    });
  }

  test('a forged session cookie does not open the panel', async ({ page, context, baseURL }) => {
    await context.addCookies([
      { name: 'sb-127-auth-token', value: 'base64-eyJmb3JnZWQiOnRydWV9', url: baseURL },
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
    test(`${path} opens without a session, with no draft notice or review notes`, async ({
      page,
    }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await expect(page.getByText('Draft for legal review')).toHaveCount(0);
      await expect(page.getByText('For the lawyer', { exact: false })).toHaveCount(0);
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

// W20: the headers hold on every kind of response, not only the sign-in page.
test.describe('security headers everywhere', () => {
  const pages = [
    '/',
    '/sign-in',
    '/set-password',
    '/sign-in/verify',
    '/privacy',
    '/terms',
    '/support',
    '/no-such-page',
    '/admin',
  ];
  for (const path of pages) {
    test(`${path} carries the CSP and the fixed headers`, async ({ request }) => {
      const res = await request.get(path, { maxRedirects: 0 });
      const headers = res.headers();
      expect(headers['content-security-policy']).toMatch(/script-src 'self' 'nonce-/);
      expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
      expect(headers['x-frame-options']).toBe('DENY');
      expect(headers['x-content-type-options']).toBe('nosniff');
      expect(headers['strict-transport-security']).toContain('max-age=');
      // The public pages leave indexing to their own metadata (src/lib/public-metadata.ts).
      if (!['/', '/privacy', '/terms', '/support'].includes(path))
        expect(headers['x-robots-tag']).toContain('noindex');
      expect(headers['x-powered-by']).toBeUndefined();
    });
  }

  test('the public pages are not indexed while the web is closed to parents', async ({ page }) => {
    for (const path of ['/privacy', '/terms', '/support']) {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    }
  });

  test('static files carry the fixed headers too', async ({ request }) => {
    const res = await request.get('/favicon.ico');
    expect(res.headers()['x-content-type-options']).toBe('nosniff');
    expect(res.headers()['x-frame-options']).toBe('DENY');
  });

  test('a server action posted from another site is refused (CSRF)', async ({
    request,
    baseURL,
  }) => {
    // The id of a harmless action of the sign-in page, from the build's manifest.
    const manifest = JSON.parse(
      readFileSync(join(process.cwd(), '.next/server/server-reference-manifest.json'), 'utf8'),
    ) as { node: Record<string, { exportedName?: string; workers: Record<string, unknown> }> };
    const id = Object.entries(manifest.node).find(
      ([, v]) => v.exportedName === 'keepAlive' && 'app/(auth)/sign-in/page' in v.workers,
    )?.[0];
    expect(id, 'the sign-in page has the keepAlive action').toBeTruthy();
    const post = (origin: string) =>
      request.post('/sign-in', {
        headers: { origin, 'next-action': id!, 'content-type': 'text/plain;charset=UTF-8' },
        data: '[]',
        maxRedirects: 0,
      });
    expect((await post('https://evil.example')).status()).toBe(500);
    expect((await post(new URL(baseURL!).origin)).status()).toBe(200);
  });
});

test.describe('the emailed link page (review E-2)', () => {
  const hash = 'invite-link-of-the-smoke-test';
  const link = `/auth/confirm?token_hash=${hash}&type=invite`;

  test('a GET shows one button under the panel headers and spends nothing', async ({
    page,
    baseURL,
  }) => {
    const violations: string[] = [];
    const outside: string[] = [];
    page.on('console', (message) => {
      if (/Content Security Policy|Refused to/i.test(message.text()))
        violations.push(message.text());
    });
    page.on('request', (request) => {
      if (new URL(request.url()).origin !== new URL(baseURL!).origin) outside.push(request.url());
    });
    const response = await page.goto(link);
    expect(response?.status()).toBe(200);
    const headers = response?.headers() ?? {};
    expect(headers['referrer-policy']).toBe('no-referrer');
    expect(headers['content-security-policy']).toMatch(/script-src 'self' 'nonce-/);
    expect(headers['content-security-policy']).not.toContain('unsafe-inline');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-robots-tag']).toContain('noindex');
    await expect(page.getByRole('button', { name: 'Choose a password' })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`token_hash=${hash}`));
    expect(outside).toEqual([]);
    expect(violations).toEqual([]);
  });

  test('a link Auth cannot check ends at the usual notice after the button', async ({ page }) => {
    await page.goto(link);
    await page.getByRole('button', { name: 'Choose a password' }).click();
    await expect(page).toHaveURL(/\/sign-in\?reason=link_invalid$/);
  });

  test('a malformed link goes straight to the usual notice', async ({ page }) => {
    await page.goto('/auth/confirm?type=invite');
    await expect(page).toHaveURL(/\/sign-in\?reason=link_invalid$/);
  });
});

test.describe('uptime', () => {
  test('/api/health answers without a session and shows no internals', async ({ request }) => {
    const response = await request.get('/api/health', { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toContain('no-store');
    expect(response.headers()['x-frame-options']).toBe('DENY');
    const body = await response.json();
    expect(Object.keys(body.data).sort()).toEqual(['status', 'time']);
  });
});
