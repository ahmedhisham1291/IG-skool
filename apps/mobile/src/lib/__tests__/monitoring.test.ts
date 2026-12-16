import { parseSentryDsn } from '@ig-skool/shared';

import { logger } from '../logger';
import { sentrySink, setMonitoringRole, startMonitoring } from '../monitoring';

jest.mock('expo-crypto', () => ({ randomUUID: () => '0a1b2c3d-0000-4000-8000-000000000000' }));

const DSN = 'https://publicpart@o1.ingest.example.io/42';

function dsn() {
  const parsed = parseSentryDsn(DSN);
  if (!parsed) throw new Error('test DSN does not parse');
  return parsed;
}

function capture() {
  const bodies: string[] = [];
  const fetchFn = jest.fn((_url: string, init: RequestInit) => {
    bodies.push(String(init.body));
    return Promise.resolve(new Response(null));
  }) as unknown as typeof fetch;
  return { bodies, fetchFn };
}

function eventOf(body: string | undefined) {
  return JSON.parse((body ?? '').trimEnd().split('\n')[2] ?? '{}');
}

describe('monitoring', () => {
  afterEach(() => {
    logger.setMonitor(null);
    setMonitoringRole(null);
  });

  it('stays off without a DSN', () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    startMonitoring();
    logger.error('lesson.load_failed', { reason: 'network' });
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it('sends nothing while a kid is signed in or nobody is', () => {
    const { bodies, fetchFn } = capture();
    logger.setMonitor(sentrySink(dsn(), fetchFn));
    setMonitoringRole('kid');
    logger.error('lesson.load_failed', { reason: 'network' });
    setMonitoringRole(null);
    logger.error('sign_in.failed', { reason: 'network' });
    expect(bodies).toHaveLength(0);
  });

  it('sends the event name, the codes and the role, and nothing about the person', () => {
    const { bodies, fetchFn } = capture();
    logger.setMonitor(sentrySink(dsn(), fetchFn));
    setMonitoringRole('parent');
    const careless = {
      reason: 'network',
      where: 'lesson.load',
      username: 'demo_kid',
      email: 'demo_kid@kids.igskool.invalid',
      phone: '+20 100 123 4821',
      message: 'Sam could not open the lesson',
    };
    logger.error('lesson.load_failed', careless);
    expect(bodies).toHaveLength(1);
    const body = bodies[0] ?? '';
    for (const personal of ['demo_kid', 'igskool.invalid', '4821', 'Sam']) {
      expect(body).not.toContain(personal);
    }
    const event = eventOf(body);
    expect(event.tags).toEqual({
      app: 'mobile',
      reason: 'network',
      where: 'lesson.load',
      role: 'parent',
    });
    expect(event.message).toEqual({ formatted: 'lesson.load_failed' });
    expect(event.user).toBeUndefined();
  });

  it('redacts personal data that a log line puts in an allowed field', () => {
    const { bodies, fetchFn } = capture();
    logger.setMonitor(sentrySink(dsn(), fetchFn));
    setMonitoringRole('teacher');
    logger.error('sign-in failed for parent@example.com', { reason: 'parent@example.com' });
    const event = eventOf(bodies[0]);
    expect(event.message.formatted).toBe('log.redacted');
    expect(event.tags.reason).toBe('[redacted]');
    expect(bodies[0]).not.toContain('example.com');
  });

  it('stops sending once the adult signs out', () => {
    const { bodies, fetchFn } = capture();
    logger.setMonitor(sentrySink(dsn(), fetchFn));
    setMonitoringRole('parent');
    logger.error('home.load_failed');
    setMonitoringRole(null);
    logger.error('home.load_failed');
    expect(bodies).toHaveLength(1);
  });
});
