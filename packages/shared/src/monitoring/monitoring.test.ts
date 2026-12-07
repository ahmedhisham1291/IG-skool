import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  MONITORING_REDACTED,
  buildSentryEvent,
  buildSentryRequest,
  parseSentryDsn,
  safeText,
  scrubEventName,
  scrubMonitoringContext,
  toEventId,
  type MonitoringEventInput,
} from './index.ts';

const DSN = 'https://publicpart@o1.ingest.example.io/42';

function dsn() {
  const parsed = parseSentryDsn(DSN);
  if (!parsed) throw new Error('test DSN does not parse');
  return parsed;
}

function eventOf(body: string) {
  return JSON.parse(body.trimEnd().split('\n')[2] ?? '{}');
}

function input(over: Partial<MonitoringEventInput> = {}): MonitoringEventInput {
  return {
    message: 'content.save_failed',
    app: 'web',
    environment: 'test',
    eventId: toEventId('0a1b2c3d-0000-4000-8000-000000000000'),
    now: new Date('2026-12-07T10:00:00Z'),
    ...over,
  };
}

// Personal data a careless log line could carry. None of it may reach an event.
const PERSONAL = [
  'parent@example.com',
  '+20 100 123 4821',
  '201001234821',
  'demo_kid@kids.igskool.invalid',
  '00000000-0000-4000-8000-000000000005',
  'Bearer eyJhbGciOiJIUzI1NiJ9.e30.abc',
  '{"username":"demo_kid"}',
  'GET /kids?id=42&name=Sam',
  'deadbeefdeadbeefdeadbeef',
];

describe('parseSentryDsn', () => {
  it('builds the envelope endpoint', () => {
    expect(parseSentryDsn(DSN)).toEqual({
      endpoint: 'https://o1.ingest.example.io/api/42/envelope/',
      publicKey: 'publicpart',
    });
    expect(parseSentryDsn('http://k@localhost:9000/sub/7')?.endpoint).toBe(
      'http://localhost:9000/sub/api/7/envelope/',
    );
  });

  it('refuses what is not a DSN', () => {
    for (const bad of ['', 'not a dsn', 'https://o1.ingest.example.io/42', 'ftp://k@h/1']) {
      expect(parseSentryDsn(bad)).toBeNull();
    }
  });
});

describe('safeText', () => {
  it('keeps short codes and labels', () => {
    for (const ok of ['network', 'internal', 'save-progress', 'TypeError', 'lesson.load']) {
      expect(safeText(ok)).toBe(ok);
    }
  });

  it('redacts personal data, ids, secrets and long text', () => {
    for (const bad of [...PERSONAL, 'x'.repeat(81), '', 42, null, { a: 1 }]) {
      expect(safeText(bad)).toBe(MONITORING_REDACTED);
    }
  });
});

describe('scrubMonitoringContext', () => {
  it('keeps only reason, where, name, status and a real role', () => {
    const tags = scrubMonitoringContext(
      {
        reason: 'network',
        where: 'lesson.load',
        name: 'TypeError',
        status: 503,
        email: 'parent@example.com',
        username: 'demo_kid',
        userId: '00000000-0000-4000-8000-000000000005',
        message: 'failed for Sam',
        body: { password: 'a spaced phrase' },
      },
      'parent',
    );
    expect(tags).toEqual({
      reason: 'network',
      where: 'lesson.load',
      name: 'TypeError',
      status: '503',
      role: 'parent',
    });
  });

  it('drops a role that is not one of the five and a status that is not one', () => {
    expect(scrubMonitoringContext({ status: 'parent@example.com' }, 'Sam')).toEqual({});
    expect(scrubMonitoringContext({ status: 99 }, undefined)).toEqual({});
  });

  it('redacts personal data put in an allowed key', () => {
    for (const value of PERSONAL) {
      expect(scrubMonitoringContext({ reason: value, where: value, name: value })).toEqual({
        reason: MONITORING_REDACTED,
        where: MONITORING_REDACTED,
        name: MONITORING_REDACTED,
      });
    }
  });
});

describe('buildSentryEvent', () => {
  it('carries no user, request, stack or extra data', () => {
    const event = buildSentryEvent(
      input({ context: { reason: 'internal', email: 'parent@example.com' }, role: 'kid' }),
    );
    expect(Object.keys(event).sort()).toEqual(
      [
        'environment',
        'event_id',
        'level',
        'logger',
        'message',
        'platform',
        'tags',
        'timestamp',
      ].sort(),
    );
    expect(event.tags).toEqual({ app: 'web', reason: 'internal', role: 'kid' });
    expect(event.message).toEqual({ formatted: 'content.save_failed' });
  });

  it('replaces an event name that carries data', () => {
    expect(scrubEventName('sign-in failed for parent@example.com')).toBe('log.redacted');
  });

  it('never lets an email, phone number or uuid through, whatever the log line holds', () => {
    const personal = fc.oneof(
      fc.emailAddress(),
      fc.uuid(),
      fc.stringMatching(/^\+\d{1,3} \d{3} \d{3} \d{4}$/),
      fc.stringMatching(/^\d{9,15}$/),
    );
    fc.assert(
      fc.property(personal, fc.constantFrom('reason', 'where', 'name', 'message'), (value, key) => {
        const request = buildSentryRequest(
          dsn(),
          input({ message: value, context: { [key]: value }, role: value }),
        );
        const event = eventOf(request.body);
        const sent = JSON.stringify([event.message, event.tags]);
        expect(sent).not.toContain(value);
      }),
    );
  });
});

describe('buildSentryRequest', () => {
  it('is a three-line envelope with the public key in the auth header', () => {
    const request = buildSentryRequest(dsn(), input({ release: '0.1.0' }));
    expect(request.url).toBe('https://o1.ingest.example.io/api/42/envelope/');
    expect(request.headers['x-sentry-auth']).toContain('sentry_key=publicpart');
    const lines = request.body.trimEnd().split('\n');
    expect(lines).toHaveLength(3);
    expect(JSON.parse(lines[0] ?? '')).toEqual({
      event_id: '0a1b2c3d000040008000000000000000',
      sent_at: '2026-12-07T10:00:00.000Z',
    });
    expect(JSON.parse(lines[1] ?? '')).toEqual({ type: 'event' });
    expect(eventOf(request.body).release).toBe('0.1.0');
  });
});
