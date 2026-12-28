// send-notification while the push service is slow or down (review A-22, docs/adr/0089): every
// claimed event gets its inbox rows before any push, pushes stop at the run budget, an event the
// run could not reach goes back without a try spent, and events stuck at 5 tries are closed.
import assert from 'node:assert/strict';
import { sendNotificationResponse } from '@ig-skool/shared';
import { IDS } from '../_shared/testing/fakes.ts';
import { callScheduled, N, type NotifyEnv, notifySetup } from '../_shared/testing/fake_notify.ts';
import { ExpoPushSender, type PushMessage } from '../_shared/push.ts';
import { MAX_EVENT_CLAIMS } from '../_shared/notify_ports.ts';
import { MAX_EVENT_TRIES, PUSH_BUDGET_MS, spec } from './logic.ts';

/** The platform ends an Edge Function run after 150 s of wall clock. */
const WALL_CLOCK_MS = 150_000;

function fiveEvents(env: NotifyEnv): void {
  for (const [user, name] of [
    [IDS.kid1, 'kid1'],
    [IDS.kid2, 'kid2'],
    [IDS.kid3, 'kid3'],
    [IDS.parent1, 'parent1'],
    [IDS.parent2, 'parent2'],
  ] as const) {
    env.notify.tokens.push({ user_id: user, token: `ExponentPushToken[${name}]` });
  }
  env.notify.addEvent('exam_result', N.examKid1);
  env.notify.addEvent('exam_result', N.examKid3);
  env.notify.addEvent('lesson_published', N.lesson1);
  env.notify.addEvent('attachment_added', N.attLesson);
  env.notify.addEvent('kid_signed_in', N.signInKid1);
}

async function run(env: NotifyEnv) {
  const res = await callScheduled(spec, env, {});
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return sendNotificationResponse.parse(res.body.data);
}

const tick = (env: NotifyEnv, ms: number) => {
  env.clock.now = new Date(env.clock.now.getTime() + ms);
};

/** What a run with a healthy push service stores: the inbox rows each user must get. */
async function expectedInbox(): Promise<string[]> {
  const healthy = notifySetup();
  fiveEvents(healthy);
  await run(healthy);
  return healthy.notify.notifications.map((n) => `${n.user_id} ${n.dedupe_key}`).sort();
}

Deno.test(
  'send-notification: a push service taking 45 s per send costs no inbox row and no try',
  async () => {
    const env = notifySetup();
    fiveEvents(env);
    const started = env.clock.now.getTime();
    const sendStarts: number[] = [];
    const rowsAtFirstSend: number[] = [];
    const send = env.push.send.bind(env.push);
    env.push.send = (messages: PushMessage[]) => {
      if (sendStarts.length === 0) rowsAtFirstSend.push(env.notify.notifications.length);
      sendStarts.push(env.clock.now.getTime() - started);
      tick(env, 45_000);
      return send(messages);
    };
    const stats = await run(env);
    const elapsed = env.clock.now.getTime() - started;
    const expected = await expectedInbox();

    assert.deepEqual(rowsAtFirstSend, [expected.length], 'every inbox row before the first push');
    assert.deepEqual(
      env.notify.notifications.map((n) => `${n.user_id} ${n.dedupe_key}`).sort(),
      expected,
      'every claimed event has its inbox rows',
    );
    assert.ok(
      env.notify.notifications.some((n) => n.user_id === IDS.parent1 && n.kind === 'kid_signed_in'),
      'the parent has the new-device notice',
    );
    assert.ok(
      env.notify.events.every((e) => e.processed && e.error === null),
      'all closed',
    );
    assert.ok(
      sendStarts.every((t) => t < PUSH_BUDGET_MS),
      `sends at ${sendStarts.join(', ')}`,
    );
    assert.ok(elapsed < WALL_CLOCK_MS, `the run took ${elapsed} ms`);
    assert.ok(stats.pushes_skipped > 0, 'the pushes past the budget are counted');
    assert.equal(stats.events_released, 0);
  },
);

Deno.test('send-notification: a send Expo does not answer is not tried again', async () => {
  const env = notifySetup();
  fiveEvents(env);
  let calls = 0;
  const hanging = (() => {
    calls++;
    tick(env, 10_000);
    return Promise.reject(new TypeError('fetch: no answer within 10000 ms'));
  }) as unknown as typeof fetch;
  env.deps.push = new ExpoPushSender(
    { accessToken: 'test expo value' },
    hanging,
    (ms) => Promise.resolve(tick(env, ms)),
    10_000,
    () => env.clock.now.getTime(),
  );
  const started = env.clock.now.getTime();
  const stats = await run(env);
  assert.equal(calls, 5, 'one send per event, no second try');
  assert.equal(env.clock.now.getTime() - started, 50_000);
  assert.equal(stats.notifications, (await expectedInbox()).length);
  assert.ok(stats.push_errors > 0);
  assert.ok(env.notify.events.every((e) => e.processed));
  assert.ok(env.errors.every((e) => e.event === 'send-notification.push_failed'));
});

Deno.test(
  'send-notification: events the run cannot reach go back without a try spent',
  async () => {
    const env = notifySetup();
    fiveEvents(env);
    const context = env.notify.eventContext.bind(env.notify);
    env.notify.eventContext = (event) => {
      tick(env, 40_000);
      return context(event);
    };
    const stats = await run(env);
    assert.equal(stats.events, 5);
    assert.equal(stats.events_released, 2);
    const waiting = env.notify.events.filter((e) => !e.processed);
    assert.equal(waiting.length, 2);
    assert.ok(
      waiting.every((e) => e.tries === 0 && e.claimed_at === null),
      'no try spent',
    );

    const next = await run(env);
    assert.equal(next.events, 2, 'taken by the next run at once');
    assert.ok(env.notify.events.every((e) => e.processed));
  },
);

Deno.test(
  'send-notification: events stuck at the last try are closed, counted and logged',
  async () => {
    const env = notifySetup();
    env.notify.addEvent('exam_result', N.examKid1);
    env.notify.addEvent('exam_result', N.examKid3);
    const [old, recent] = env.notify.events;
    old!.tries = MAX_EVENT_TRIES;
    old!.claimed_at = new Date(env.clock.now.getTime() - 2 * 60 * 60 * 1000);
    recent!.tries = MAX_EVENT_TRIES;
    recent!.claimed_at = new Date(env.clock.now.getTime() - 60 * 1000);
    const stats = await run(env);
    assert.equal(stats.events, 0, 'never claimed again');
    assert.equal(stats.events_abandoned, 1);
    assert.equal(old!.processed, true, 'closed, so pruning removes it after the retention time');
    assert.equal(old!.error, 'abandoned');
    assert.equal(recent!.processed, false, 'a run may still hold the recent one');
    assert.equal(env.notify.notifications.length, 0, 'nothing is sent for a closed event');
    assert.deepEqual(env.errors, [
      { event: 'send-notification.events_abandoned', data: { code: 'abandoned', count: 1 } },
    ]);
  },
);

Deno.test('send-notification: past the budget no preference or token is read', async () => {
  const env = notifySetup();
  fiveEvents(env);
  const started = env.clock.now.getTime();
  const send = env.push.send.bind(env.push);
  env.push.send = (messages: PushMessage[]) => {
    tick(env, 45_000);
    return send(messages);
  };
  let readsPastBudget = 0;
  const pastBudget = () => env.clock.now.getTime() - started >= PUSH_BUDGET_MS;
  const allowed = env.notify.pushAllowed.bind(env.notify);
  env.notify.pushAllowed = (ids) => {
    if (pastBudget()) readsPastBudget++;
    return allowed(ids);
  };
  const tokens = env.notify.pushTokens.bind(env.notify);
  env.notify.pushTokens = (ids) => {
    if (pastBudget()) readsPastBudget++;
    return tokens(ids);
  };
  const stats = await run(env);
  assert.ok(stats.pushes_skipped > 0, 'the rows past the budget are still counted');
  assert.equal(readsPastBudget, 0);
});

Deno.test('send-notification: a release that fails does not stop the other releases', async () => {
  const env = notifySetup();
  fiveEvents(env);
  const context = env.notify.eventContext.bind(env.notify);
  env.notify.eventContext = (event) => {
    tick(env, 40_000);
    return context(event);
  };
  const release = env.notify.releaseEvent.bind(env.notify);
  let calls = 0;
  env.notify.releaseEvent = (event) => {
    calls++;
    if (calls === 1) return Promise.reject(new Error('events.release: a row with a name in it'));
    return release(event);
  };
  const stats = await run(env);
  assert.equal(calls, 2, 'both unreached events are handed back');
  assert.equal(stats.events_released, 1);
  const waiting = env.notify.events.filter((e) => !e.processed);
  assert.equal(waiting.filter((e) => e.claimed_at === null).length, 1);
  assert.deepEqual(
    env.errors.map((e) => e.event),
    ['send-notification.release_failed'],
  );
  assert.doesNotMatch(JSON.stringify(env.errors), /name in it/);
});

Deno.test(
  'send-notification: a failure that cannot be recorded does not stop the run',
  async () => {
    const env = notifySetup();
    env.notify.tokens.push({ user_id: IDS.parent1, token: 'ExponentPushToken[parent1]' });
    env.notify.addEvent('exam_result', N.examKid1);
    env.notify.addEvent('exam_result', N.examKid3);
    const second = env.notify.events[1]!.id;
    const context = env.notify.eventContext.bind(env.notify);
    env.notify.eventContext = (event) =>
      event.id === second ? Promise.reject(new Error('events.context: down')) : context(event);
    const finish = env.notify.finishEvent.bind(env.notify);
    env.notify.finishEvent = (id, error, giveUp) =>
      id === second
        ? Promise.reject(new Error('events.finish: a row with a name in it'))
        : finish(id, error, giveUp);
    const res = await callScheduled(spec, env, {});
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const stats = sendNotificationResponse.parse(res.body.data);
    assert.equal(stats.failed_events, 1);
    assert.equal(stats.pushes_sent, 1, 'the push of the first event');
    assert.equal(env.notify.events[1]!.processed, false, 'claimed, so a later run takes it again');
    assert.deepEqual(
      env.errors.map((e) => [e.event, e.data?.where]),
      [
        ['send-notification.event_failed', 'events.context'],
        ['send-notification.record_failed', 'events.finish'],
      ],
    );
    assert.doesNotMatch(JSON.stringify(env.errors), /name in it/);
  },
);

Deno.test(
  'send-notification: MAX_EVENT_CLAIMS is the try limit of claim_notification_events()',
  async () => {
    // The current definition of every SQL function, kept equal to the migrations by the CI db job.
    const schema = await Deno.readTextFile(new URL('../../schema/public.sql', import.meta.url));
    const start = schema.indexOf('FUNCTION "public"."claim_notification_events"');
    assert.ok(start >= 0, 'claim_notification_events() is in the schema snapshot');
    const body = schema.slice(start, schema.indexOf('$$;', start));
    const limits = [...body.matchAll(/\btries\s*<\s*(\d+)/g)].map((m) => Number(m[1]));
    assert.deepEqual(limits, [MAX_EVENT_CLAIMS]);
  },
);

Deno.test('send-notification: tickets that cannot be kept cost their receipts only', async () => {
  const env = notifySetup();
  for (let i = 0; i < 250; i++) {
    env.notify.tokens.push({ user_id: IDS.kid1, token: `ExponentPushToken[device${i}]` });
  }
  const gone = 'ExponentPushToken[device0]';
  env.push.dead.add(gone);
  env.notify.addEvent('lesson_published', N.lesson1);
  const save = env.notify.saveTickets.bind(env.notify);
  let calls = 0;
  env.notify.saveTickets = (rows) =>
    ++calls === 1
      ? Promise.reject(new Error('push_tickets.insert: a recognisable failure phrase'))
      : save(rows);
  const stats = await run(env);
  assert.equal(stats.pushes_sent, 249, 'the batches after it are sent');
  assert.equal(stats.push_errors, 1, 'the dead token');
  assert.equal(stats.tickets_lost, 99);
  assert.equal(env.notify.tickets.length, 150);
  assert.equal(stats.tokens_removed, 1);
  assert.ok(!env.notify.tokens.some((t) => t.token === gone));
  assert.deepEqual(env.errors, [
    {
      event: 'send-notification.tickets_failed',
      data: { name: 'Error', where: 'push_tickets.insert', count: 99 },
    },
  ]);
});
