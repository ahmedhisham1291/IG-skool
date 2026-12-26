import { AppError, FEATURE_DEFAULTS } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fakePostgrest, type FakeServer } from '@/lib/data/testing/fake-postgrest';
import { mockState } from '../model/gallery-mocks';

// The Plan page's reads and the Subscribe action, against the answers of the payment functions
// (their own rules are tested in supabase/functions with the mock provider).
vi.mock('server-only', () => ({}));
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }));
let origin: string | null = 'https://web.test';
vi.mock('next/headers', () => ({
  headers: async () => new Headers(origin ? { origin } : {}),
}));
const server: FakeServer = { tables: {}, maxRows: 1000, requests: [] };
let signedIn = true;
vi.mock('@/lib/access', () => ({ ROUTES: { plan: '/family/plan' } }));
vi.mock('@/lib/data/parent-client', () => ({
  parentClient: async () => {
    if (!signedIn) throw new AppError('unauthenticated');
    return { supabase: fakePostgrest(server) };
  },
}));
let switchOn = true;
vi.mock('@/lib/feature-switches', () => ({
  getFeatureSwitches: async () => ({ ...FEATURE_DEFAULTS, payments: switchOn }),
}));
const callFunction = vi.fn<(client: unknown, name: string, body: unknown) => Promise<unknown>>();
vi.mock('@/lib/supabase/functions', () => ({
  callFunction: (client: unknown, name: string, body: unknown) => callFunction(client, name, body),
}));

const { subscribe } = await import('./actions');
const { getPlanPage } = await import('./queries');

const INTENT = '7c0c0000-0000-4000-8000-000000000099';
const answers: Record<string, unknown> = {};

beforeEach(() => {
  signedIn = true;
  switchOn = true;
  origin = 'https://web.test';
  Object.assign(answers, {
    'billing-state': mockState({ free_period: false, web_payments: true }),
    'billing-intent': { intent_id: INTENT },
    'web-checkout': { checkout_url: 'https://pay.test/checkout/1' },
  });
  callFunction.mockReset().mockImplementation(async (_client, name) => {
    const answer = answers[name];
    if (answer instanceof Error) throw answer;
    return answer;
  });
  const row = { billing_interval: 'month', currency: 'EGP', price_cents: 12_300, active: true };
  server.tables = {
    plans: [
      { ...row, code: 'pro2.monthly', level: 2 },
      { ...row, code: 'pro3.monthly', level: 3, active: false },
      { ...row, code: 'family', level: null },
    ],
  };
});

describe('getPlanPage', () => {
  it('shows the active plans of the database', async () => {
    const { view } = await getPlanPage();
    expect(view).toMatchObject({ kind: 'offer', options: [{ code: 'pro2.monthly', level: 2 }] });
  });

  it('refuses everyone who is not a parent, and any other answer than a parent’s', async () => {
    signedIn = false;
    await expect(getPlanPage()).rejects.toMatchObject({ code: 'unauthenticated' });
    expect(callFunction).not.toHaveBeenCalled();
    signedIn = true;
    answers['billing-state'] = { role: 'kid', access: 'open', ends_at: null };
    await expect(getPlanPage()).rejects.toMatchObject({ code: 'forbidden' });
  });
});

describe('subscribe', () => {
  const pay = () => subscribe({ planCode: 'pro2.monthly' });

  it('makes an intent, then a checkout that returns to this site', async () => {
    await expect(pay()).resolves.toEqual({
      ok: true,
      data: { url: 'https://pay.test/checkout/1' },
    });
    expect(callFunction.mock.calls.map(([, name, body]) => [name, body])).toEqual([
      ['billing-intent', { plan_code: 'pro2.monthly', provider: 'web' }],
      ['web-checkout', { intent_id: INTENT, return_url: 'https://web.test/family/plan?paid=1' }],
    ]);
  });

  it('calls nothing while payments are off, without a parent, or with a bad request', async () => {
    switchOn = false;
    await expect(pay()).resolves.toEqual({ ok: false, code: 'feature_off' });
    switchOn = true;
    signedIn = false;
    await expect(pay()).resolves.toEqual({ ok: false, code: 'unauthenticated' });
    signedIn = true;
    for (const bad of [
      { planCode: 'pro9.monthly' },
      { planCode: 'x'.repeat(100_000) },
      { planCode: 'pro1.monthly', amount_cents: 1 },
      { planCode: 'pro1.monthly', parent_id: INTENT },
    ]) {
      await expect(subscribe(bad)).resolves.toEqual({ ok: false, code: 'bad_request' });
    }
    expect(callFunction).not.toHaveBeenCalled();
  });

  it('gives the server’s refusal as it is: no provider, a plan already there', async () => {
    for (const code of ['not_configured', 'conflict', 'level_too_low'] as const) {
      answers['billing-intent'] = new AppError(code);
      await expect(pay()).resolves.toEqual({ ok: false, code });
    }
  });

  it('never sends the browser to an address that is not a web page', async () => {
    answers['web-checkout'] = { checkout_url: 'javascript:alert(1)' };
    await expect(pay()).resolves.toEqual({ ok: false, code: 'internal' });
  });
});
