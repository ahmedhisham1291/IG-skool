import { parseSentryDsn } from '@ig-skool/shared';
import { describe, expect, it, vi } from 'vitest';

import { requestFailure, sentrySink } from './monitoring';

function dsn() {
  const parsed = parseSentryDsn('https://publicpart@o1.ingest.example.io/42');
  if (!parsed) throw new Error('test DSN does not parse');
  return parsed;
}

function capture() {
  const bodies: string[] = [];
  const fetchFn = vi.fn((_url: string | URL | Request, init?: RequestInit) => {
    bodies.push(String(init?.body));
    return Promise.resolve(new Response(null));
  });
  return { bodies, fetchFn: fetchFn as unknown as typeof fetch };
}

function eventOf(body: string | undefined) {
  return JSON.parse((body ?? '').trimEnd().split('\n')[2] ?? '{}');
}

describe('web monitoring', () => {
  it('sends the event name and codes, and nothing about the user', () => {
    const { bodies, fetchFn } = capture();
    sentrySink(dsn(), fetchFn)('people.load_failed', {
      reason: 'internal',
      where: 'people',
      email: 'teacher@example.com',
      userId: '00000000-0000-4000-8000-000000000003',
      body: { display_name: 'Demo Teacher' },
    });
    const body = bodies[0] ?? '';
    for (const personal of ['example.com', '00000000-0000', 'Demo Teacher']) {
      expect(body).not.toContain(personal);
    }
    const event = eventOf(body);
    expect(event.tags).toEqual({ app: 'web', reason: 'internal', where: 'people' });
    expect(event.user).toBeUndefined();
    expect(event.request).toBeUndefined();
  });

  it('keeps the kind of route and the class of a failed request, never its message', () => {
    const error = new TypeError('cannot read the profile of teacher@example.com');
    expect(requestFailure(error, 'action')).toEqual({ where: 'action', name: 'TypeError' });
    expect(requestFailure('a thrown string', 'render')).toEqual({
      where: 'render',
      name: 'unknown',
    });
  });

  it('never throws into the request when Sentry cannot be reached', async () => {
    const failing = vi.fn(() => Promise.reject(new Error('offline'))) as unknown as typeof fetch;
    expect(() => sentrySink(dsn(), failing)('x.failed')).not.toThrow();
    await Promise.resolve();
  });
});
