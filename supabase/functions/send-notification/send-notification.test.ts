import assert from 'node:assert/strict';
import { pushDataSchema, sendNotificationResponse } from '@ig-skool/shared';
import { IDS } from '../_shared/testing/fakes.ts';
import {
  callScheduled,
  N,
  type NotifyEnv,
  notifySetup,
  scheduledAbuseTests,
} from '../_shared/testing/fake_notify.ts';
import { spec } from './logic.ts';

const token = (name: string) => `ExponentPushToken[${name}]`;

function withTokens(env: NotifyEnv): void {
  for (const [user, name] of [
    [IDS.kid1, 'kid1'],
    [IDS.kid2, 'kid2'],
    [IDS.kid3, 'kid3'],
    [IDS.parent1, 'parent1'],
    [IDS.parent2, 'parent2'],
  ] as const) {
    env.notify.tokens.push({ user_id: user, token: token(name) });
  }
}

async function run(env: NotifyEnv, body: Record<string, unknown> = {}) {
  const res = await callScheduled(spec, env, body);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return sendNotificationResponse.parse(res.body.data);
}

function inbox(env: NotifyEnv, user: string) {
  return env.notify.notifications.filter((n) => n.user_id === user);
}

scheduledAbuseTests(spec, {}, (env) => env.notify.events.some((e) => e.tries > 0));

Deno.test('send-notification: a published lesson reaches every kid, not the parents', async () => {
  const env = notifySetup();
  withTokens(env);
  env.notify.addEvent('lesson_published', N.lesson1);
  const stats = await run(env);
  assert.equal(stats.events, 1);
  assert.equal(stats.notifications, 3);
  assert.deepEqual(env.push.sent.map((m) => m.to).sort(), [
    token('kid1'),
    token('kid2'),
    token('kid3'),
  ]);
  const row = inbox(env, IDS.kid1)[0]!;
  assert.equal(row.title, 'New lesson');
  assert.match(row.body, /Fractions/);
  assert.deepEqual(row.data, { lesson_id: N.lesson1 });
  assert.equal(inbox(env, IDS.parent1).length, 0);
  const data = pushDataSchema.parse(env.push.sent[0]!.data);
  assert.equal(data.kind, 'lesson_published');
  assert.ok(env.notify.events[0]!.processed);
});

Deno.test(
  'send-notification: an exam result reaches the kid and only their own parent',
  async () => {
    const env = notifySetup();
    withTokens(env);
    env.notify.addEvent('exam_result', N.examKid3);
    await run(env);
    assert.deepEqual(
      env.notify.notifications.map((n) => n.user_id).sort(),
      [IDS.parent2, IDS.kid3].sort(),
    );
    const parent = inbox(env, IDS.parent2)[0]!;
    assert.equal(parent.body, 'Nour scored 50% in “Fractions exam”.');
    assert.equal(parent.data.kid_id, IDS.kid3);
    assert.equal(inbox(env, IDS.kid3)[0]!.body, 'You scored 50% in “Fractions exam”.');
    assert.ok(env.push.sent.every((m) => m.to !== token('parent1') && m.to !== token('kid1')));
    const everything = JSON.stringify([env.notify.notifications, env.push.sent]);
    assert.ok(!everything.includes('kid_three'), 'no username in a notification or push');
    assert.ok(!everything.includes('@'), 'no email address in a notification or push');
  },
);

Deno.test('send-notification: attachments reach the kid, the class or the lesson', async () => {
  const env = notifySetup();
  env.notify.addEvent('attachment_added', N.attKid3);
  env.notify.addEvent('attachment_added', N.attClass);
  env.notify.addEvent('attachment_added', N.attLesson);
  env.notify.addEvent('attachment_added', N.attDraft);
  await run(env);
  const by = (att: string) =>
    env.notify.notifications
      .filter((n) => n.data.attachment_id === att)
      .map((n) => n.user_id)
      .sort();
  assert.deepEqual(by(N.attKid3), [IDS.parent2, IDS.kid3].sort());
  assert.deepEqual(by(N.attClass), [IDS.kid1]);
  assert.deepEqual(by(N.attLesson), [IDS.kid1, IDS.kid2, IDS.kid3].sort());
  assert.deepEqual(by(N.attDraft), [], 'nothing for a draft lesson');
  assert.match(inbox(env, IDS.parent2)[0]!.body, /for Nour in “Fractions”/);
});

Deno.test(
  'send-notification: push preference off keeps the inbox row and sends no push',
  async () => {
    const env = notifySetup();
    withTokens(env);
    env.notify.pushOff.add(IDS.kid2);
    env.notify.addEvent('lesson_published', N.lesson1);
    await run(env);
    assert.equal(inbox(env, IDS.kid2).length, 1);
    assert.ok(!env.push.sent.some((m) => m.to === token('kid2')));
    assert.equal(env.push.sent.length, 2);
  },
);

Deno.test('send-notification: the result of a hidden chapter exam is told to nobody', async () => {
  const env = notifySetup();
  withTokens(env);
  env.notify.hiddenExams.add(N.examKid1);
  env.notify.addEvent('exam_result', N.examKid1);
  env.notify.addEvent('exam_result', N.examKid3);
  const stats = await run(env);
  assert.equal(stats.events, 2);
  assert.equal(inbox(env, IDS.kid1).length + inbox(env, IDS.parent1).length, 0);
  assert.equal(inbox(env, IDS.kid3).length, 1, 'the other exam is announced');
  assert.ok(!env.push.sent.some((m) => [token('kid1'), token('parent1')].includes(m.to)));
  assert.ok(
    env.notify.events.every((e) => e.processed),
    'and the event is closed',
  );
});

Deno.test('send-notification: without Expo configured the inbox still fills', async () => {
  const env = notifySetup({ push: false });
  withTokens(env);
  env.notify.addEvent('exam_result', N.examKid1);
  const stats = await run(env);
  assert.equal(stats.notifications, 2);
  assert.equal(stats.pushes_sent, 0);
  assert.equal(env.push.sent.length, 0);
});

Deno.test('send-notification: deactivated kids get nothing', async () => {
  const env = notifySetup();
  env.notify.kids.find((k) => k.id === IDS.kid1)!.active = false;
  env.notify.addEvent('exam_result', N.examKid1);
  env.notify.addEvent('lesson_published', N.lesson1);
  await run(env);
  assert.equal(inbox(env, IDS.kid1).length, 0);
  assert.equal(inbox(env, IDS.parent1).length, 0);
});

Deno.test('send-notification: a repeated run or event writes and pushes nothing new', async () => {
  const env = notifySetup();
  withTokens(env);
  env.notify.addEvent('exam_result', N.examKid1);
  await run(env);
  const rows = env.notify.notifications.length;
  const pushes = env.push.sent.length;
  assert.equal((await run(env)).events, 0);
  // The same event raised again (for example after a retry) is deduplicated per user.
  env.notify.events[0]!.processed = false;
  env.notify.events[0]!.claimed_at = null;
  const again = await run(env);
  assert.equal(again.notifications, 0);
  assert.equal(env.notify.notifications.length, rows);
  assert.equal(env.push.sent.length, pushes);
});

Deno.test('send-notification: pushes go out in batches of 100', async () => {
  const env = notifySetup();
  for (let i = 0; i < 250; i++)
    env.notify.tokens.push({ user_id: IDS.kid1, token: token(`device${i}`) });
  env.notify.addEvent('lesson_published', N.lesson1);
  const stats = await run(env);
  assert.deepEqual(env.push.batches, [100, 100, 50]);
  assert.equal(stats.pushes_sent, 250);
  assert.equal(env.notify.tickets.length, 250);
});

Deno.test('send-notification: dead tokens are removed from tickets and from receipts', async () => {
  const env = notifySetup();
  withTokens(env);
  env.push.dead.add(token('kid2'));
  env.push.deadOnReceipt.add(token('kid3'));
  env.notify.addEvent('lesson_published', N.lesson1);
  const first = await run(env);
  assert.equal(first.push_errors, 1);
  assert.equal(first.tokens_removed, 1);
  assert.equal(first.receipts_checked, 0, 'receipts wait 15 minutes');
  assert.ok(!env.notify.tokens.some((t) => t.token === token('kid2')));

  env.clock.now = new Date(env.clock.now.getTime() + 16 * 60 * 1000);
  const later = await run(env);
  assert.equal(later.receipts_checked, 2);
  assert.equal(later.tokens_removed, 1);
  assert.ok(!env.notify.tokens.some((t) => t.token === token('kid3')));
  assert.ok(env.notify.tokens.some((t) => t.token === token('kid1')));
  assert.equal(env.notify.tickets.length, 0);
});

Deno.test('send-notification: tickets without a receipt are dropped after 24 hours', async () => {
  const env = notifySetup();
  env.notify.tickets.push({
    ticket_id: 'unknown-ticket',
    user_id: IDS.kid1,
    token: token('kid1'),
    created_at: new Date(env.clock.now.getTime() - 20 * 60 * 1000).toISOString(),
  });
  await run(env);
  assert.equal(env.notify.tickets.length, 1, 'kept while Expo may still answer');
  env.clock.now = new Date(env.clock.now.getTime() + 25 * 60 * 60 * 1000);
  await run(env);
  assert.equal(env.notify.tickets.length, 0);
});

Deno.test('send-notification: a failing push keeps the inbox row and ends the event', async () => {
  const env = notifySetup();
  withTokens(env);
  env.push.send = () => Promise.reject(new Error('a recognisable push phrase'));
  env.notify.addEvent('exam_result', N.examKid1);
  const stats = await run(env);
  assert.equal(stats.notifications, 2);
  assert.equal(stats.push_errors, 2);
  assert.ok(env.notify.events[0]!.processed);
  assert.deepEqual(env.errors, [
    { event: 'send-notification.push_failed', data: { name: 'Error', where: 'unknown', count: 2 } },
  ]);
  assert.ok(!JSON.stringify(env.errors).includes('recognisable'), 'no message is logged');
});

Deno.test(
  'send-notification: a failing event is retried, then given up after 5 tries',
  async () => {
    const env = notifySetup();
    env.notify.brokenContext = true;
    env.notify.addEvent('lesson_published', N.lesson1);
    for (let i = 1; i <= 4; i++) {
      assert.equal((await run(env)).failed_events, 1);
      assert.equal(env.notify.events[0]!.processed, false, `try ${i}`);
    }
    await run(env);
    assert.equal(env.notify.events[0]!.processed, true);
    assert.equal(env.notify.events[0]!.error, 'Error at unknown', 'only the safe form is stored');
    assert.equal(env.errors.at(-1)?.event, 'send-notification.event_failed');
    const kept = JSON.stringify([env.errors, env.notify.events]);
    assert.ok(!kept.includes('recognisable'), 'no message is logged or stored');
    assert.equal((await run(env)).events, 0);
  },
);

Deno.test('send-notification: max_events limits one run', async () => {
  const env = notifySetup();
  env.notify.addEvent('exam_result', N.examKid1);
  env.notify.addEvent('exam_result', N.examKid3);
  assert.equal((await run(env, { max_events: 1 })).events, 1);
  assert.equal((await run(env, { max_events: 1 })).events, 1);
  const bad = await callScheduled(spec, env, { max_events: 1000 });
  assert.equal(bad.body.error?.code, 'bad_request');
});

Deno.test('send-notification: a kid sign-in tells the parent only, by first name', async () => {
  const env = notifySetup();
  withTokens(env);
  env.notify.addEvent('kid_signed_in', N.signInKid1);
  const stats = await run(env);
  assert.equal(stats.notifications, 1);
  assert.equal(inbox(env, IDS.kid1).length, 0);
  const [row] = inbox(env, IDS.parent1);
  assert.equal(row?.title, 'New device');
  assert.equal(row?.body, 'Laila signed in on a new device.');
  assert.deepEqual(row?.data, { kid_id: IDS.kid1 });
  assert.doesNotMatch(JSON.stringify(row), /kid_one/, 'no username');
});

Deno.test('send-notification: the parent hears of a kid and a code an admin made', async () => {
  const env = notifySetup();
  const code = '10000000-0000-4000-8000-00000000c0de';
  env.notify.adminCodes.set(code, IDS.kid1);
  env.notify.addEvent('kid_added', IDS.kid1);
  env.notify.addEvent('kid_code_made', code);
  assert.equal((await run(env)).notifications, 2);
  assert.equal(inbox(env, IDS.kid1).length, 0);
  const rows = inbox(env, IDS.parent1);
  assert.deepEqual(
    rows.map((r) => r.body),
    [
      'An administrator of IG-Skool added Laila to your account.',
      'An administrator of IG-Skool made a sign-in code for Laila. An unused code of yours stops working.',
    ],
  );
  assert.ok(rows.every((r) => JSON.stringify(r.data) === JSON.stringify({ kid_id: IDS.kid1 })));
});

Deno.test('send-notification: a reached gift is news for the parent only', async () => {
  const env = notifySetup();
  const gift = '10000000-0000-4000-8000-00000000617f';
  env.notify.gifts.set(gift, IDS.kid1);
  env.notify.addEvent('gift_reached', gift);
  assert.equal((await run(env)).notifications, 1);
  assert.equal(inbox(env, IDS.kid1).length, 0);
  const [row] = inbox(env, IDS.parent1);
  assert.equal(row?.body, 'Laila has earned the points for the gift you promised.');
  assert.deepEqual(row?.data, { kid_id: IDS.kid1 });
});

Deno.test(
  'send-notification: with the notifications switch off, nothing is sent and the queue is closed',
  async () => {
    const env = notifySetup();
    withTokens(env);
    env.notify.switchedOff.add('notifications');
    env.notify.addEvent('lesson_published', N.lesson1);
    env.notify.addEvent('exam_result', N.examKid3);
    const stats = await run(env);
    assert.equal(stats.events, 2);
    assert.equal(stats.notifications, 0);
    assert.equal(stats.pushes_sent, 0);
    assert.equal(env.notify.notifications.length, 0, 'no inbox rows');
    assert.equal(env.push.sent.length, 0, 'no pushes');
    assert.ok(env.notify.events.every((e) => e.processed && e.error === null));

    // Turned on again: the closed events are not sent later in a burst; new ones are.
    env.notify.switchedOff.delete('notifications');
    const later = await run(env);
    assert.equal(later.events, 0);
    assert.equal(env.push.sent.length, 0);
    env.notify.addEvent('exam_result', N.examKid1);
    const next = await run(env);
    assert.equal(next.events, 1);
    assert.ok(env.notify.notifications.length > 0);
    assert.ok(env.push.sent.length > 0);
  },
);

Deno.test('send-notification: the weekly_email switch does not stop notifications', async () => {
  const env = notifySetup();
  withTokens(env);
  env.notify.switchedOff.add('weekly_email');
  env.notify.addEvent('lesson_published', N.lesson1);
  const stats = await run(env);
  assert.equal(stats.notifications, 3);
  assert.equal(env.push.sent.length, 3);
});

const CHANGE = '70000000-0000-4000-8000-000000000001';

Deno.test(
  'send-notification: a changed password is told in the inbox, by push and by email',
  async () => {
    const env = notifySetup();
    withTokens(env);
    env.notify.accountChanges.set(CHANGE, IDS.parent1);
    env.notify.addEvent('password_changed', CHANGE);
    const stats = await run(env);
    assert.equal(stats.notifications, 1);
    const [row] = inbox(env, IDS.parent1);
    assert.equal(row?.title, 'Password changed');
    assert.deepEqual(row?.data, {});
    assert.equal(env.email.sent.length, 1);
    assert.equal(env.email.sent[0]?.to, env.notify.parents.get(IDS.parent1)?.email);
    assert.doesNotMatch(
      `${row?.body} ${env.email.sent[0]?.text}`,
      /http|\d{6}/,
      'no link and no code',
    );
    await run(env);
    assert.equal(env.email.sent.length, 1, 'once');
  },
);

Deno.test(
  'send-notification: account news is mailed even with notifications switched off',
  async () => {
    const env = notifySetup();
    env.notify.switchedOff.add('notifications');
    env.notify.accountChanges.set(CHANGE, IDS.parent1);
    env.notify.addEvent('number_changed', CHANGE);
    await run(env);
    assert.equal(inbox(env, IDS.parent1).length, 0);
    assert.equal(env.email.sent.length, 1);
  },
);
