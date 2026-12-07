import assert from 'node:assert/strict';
import { parseSentryDsn } from '@ig-skool/shared';
import { createLogger, MockReporter, reporterFromEnv, SentryReporter } from './monitoring.ts';

const DSN = 'https://publicpart@o1.ingest.example.io/42';

function capture() {
  const requests: { url: string; body: string }[] = [];
  const fetchFn = ((url: string, init: RequestInit) => {
    requests.push({ url, body: String(init.body) });
    return Promise.resolve(new Response(null, { status: 200 }));
  }) as typeof fetch;
  return { requests, fetchFn };
}

Deno.test('monitoring is off without a DSN or with a malformed one', () => {
  assert.equal(reporterFromEnv(null), null);
  assert.equal(reporterFromEnv({ dsn: 'not a dsn', environment: 'production' }), null);
  assert.ok(reporterFromEnv({ dsn: DSN, environment: 'production' }) instanceof SentryReporter);
});

Deno.test('the logger writes the server log and reports to the reporter', () => {
  const reporter = new MockReporter();
  const lines: string[] = [];
  const log = createLogger(reporter, { error: (event) => lines.push(event) });
  log.error('create-kid.failed', { where: 'create-kid' });
  assert.deepEqual(lines, ['create-kid.failed']);
  assert.deepEqual(reporter.events, [
    { event: 'create-kid.failed', data: { where: 'create-kid' } },
  ]);
});

Deno.test(
  'a Sentry event carries the role and codes, never personal data or messages',
  async () => {
    const { requests, fetchFn } = capture();
    const dsn = parseSentryDsn(DSN);
    assert.ok(dsn);
    const reporter = new SentryReporter(
      dsn,
      'test',
      fetchFn,
      () => new Date('2026-12-07T10:00:00Z'),
    );
    reporter.report('weekly-report.send_failed', {
      parent: '00000000-0000-4000-8000-000000000004',
      message: 'Resend refused parent@example.com',
      email: 'parent@example.com',
      phone: '+20 100 123 4821',
      username: 'demo_kid',
      where: 'weekly-report',
      name: 'Error',
      role: 'parent',
    });
    await Promise.resolve();
    assert.equal(requests.length, 1);
    assert.equal(requests[0]?.url, 'https://o1.ingest.example.io/api/42/envelope/');
    const body = requests[0]?.body ?? '';
    for (const personal of ['00000000-0000', 'example.com', '4821', 'demo_kid', 'Resend refused']) {
      assert.ok(!body.includes(personal), `the event holds ${personal}`);
    }
    const event = JSON.parse(body.trimEnd().split('\n')[2] ?? '{}');
    assert.deepEqual(event.tags, {
      app: 'functions',
      where: 'weekly-report',
      name: 'Error',
      role: 'parent',
    });
    assert.equal(event.user, undefined);
    assert.equal(event.request, undefined);
  },
);

Deno.test('a failed send never throws into the request', async () => {
  const dsn = parseSentryDsn(DSN);
  assert.ok(dsn);
  const failing = (() => Promise.reject(new Error('offline'))) as typeof fetch;
  new SentryReporter(dsn, 'test', failing).report('x.failed');
  await new Promise((resolve) => setTimeout(resolve, 0));
});
