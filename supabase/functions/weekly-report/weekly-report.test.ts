import assert from 'node:assert/strict';
import { weeklyReportResponse } from '@ig-skool/shared';
import { IDS } from '../_shared/testing/fakes.ts';
import {
  callScheduled,
  type NotifyEnv,
  notifySetup,
  scheduledAbuseTests,
} from '../_shared/testing/fake_notify.ts';
import {
  DEFAULT_MAX_PARENTS,
  EMAIL_PAUSE_MS,
  MAX_BATCH,
  RUN_BUDGET_MS,
  spec,
  weeklyEmailKey,
} from './logic.ts';
import { cairoClock, inReportWindow, weekEnding } from './week.ts';

// Sunday 6 December 2026, 18:05 in Cairo (UTC+2 in winter).
const SUNDAY_EVENING = new Date('2026-12-06T16:05:00Z');

async function run(env: NotifyEnv, body: Record<string, unknown> = {}) {
  const res = await callScheduled(spec, env, body);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return weeklyReportResponse.parse(res.body.data);
}

function withNumbers(env: NotifyEnv): void {
  env.notify.week.set(IDS.kid1, {
    kid_id: IDS.kid1,
    lessons_total: 12,
    lessons_completed: 5,
    avg_grade_pct: 76.4,
    lessons_completed_week: 2,
    exam_pcts_week: [80, 90],
  });
  env.notify.week.set(IDS.kid3, {
    kid_id: IDS.kid3,
    lessons_total: 12,
    lessons_completed: 1,
    avg_grade_pct: 50,
    lessons_completed_week: 0,
    exam_pcts_week: [],
  });
}

scheduledAbuseTests(spec, {}, (env) => env.email.sent.length > 0 || env.notify.weekly.size > 0);

Deno.test('weekly-report: the window is Sunday 18:00 to 21:00 in Cairo, summer and winter', () => {
  assert.equal(inReportWindow(new Date('2026-12-06T16:00:00Z')), true, 'winter, UTC+2');
  assert.equal(inReportWindow(new Date('2026-12-06T15:59:00Z')), false);
  assert.equal(inReportWindow(new Date('2026-12-06T19:00:00Z')), false, '21:00 Cairo');
  assert.equal(inReportWindow(new Date('2026-07-05T15:00:00Z')), true, 'summer, UTC+3');
  assert.equal(inReportWindow(new Date('2026-07-05T18:00:00Z')), false);
  assert.equal(inReportWindow(new Date('2026-12-07T16:00:00Z')), false, 'a Monday');
  assert.equal(cairoClock(new Date('2026-12-05T22:30:00Z')).date, '2026-12-06');
  assert.equal(weekEnding(SUNDAY_EVENING), '2026-12-06');
  assert.equal(weekEnding(new Date('2026-12-09T10:00:00Z')), '2026-12-06');
});

Deno.test('weekly-report: each parent gets one email with a summary per kid', async () => {
  const env = notifySetup({ now: SUNDAY_EVENING });
  withNumbers(env);
  const result = await run(env);
  assert.deepEqual(result, {
    status: 'done',
    week_ending: '2026-12-06',
    sent: 2,
    failed: 0,
    more: false,
  });
  const toParent1 = env.email.sent.find((m) => m.to === 'parent1@example.com')!;
  assert.match(toParent1.text, /from 29 November to 6 December/);
  assert.match(toParent1.text, /Laila\n- Lessons completed this week: 2\n/);
  assert.match(toParent1.text, /Exams submitted this week: 2, average 85%/);
  assert.match(toParent1.text, /All lessons: 5 of 12 completed, average chapter exam grade 76%/);
  assert.match(
    toParent1.text,
    /Omar\n- Lessons completed this week: 0\n- Exams submitted this week: none\n- All lessons: 0 of 0 completed, no chapter exam yet/,
  );
  // Both places where the parent can turn it off (docs/adr/0143).
  assert.match(toParent1.text, /"Weekly email" in Settings in the phone app/);
  assert.match(toParent1.text, /"Weekly progress email" in Settings on the website/);
  assert.ok(!toParent1.text.includes('Nour'), 'no other family in the email');
  const toParent2 = env.email.sent.find((m) => m.to === 'parent2@example.com')!;
  assert.match(toParent2.text, /Nour/);
  assert.ok(!toParent2.text.includes('Laila'));
  for (const m of env.email.sent) assert.ok(!/kid_(one|two|three)/.test(m.text), 'no usernames');
});

Deno.test('weekly-report: a repeated run sends nothing new', async () => {
  const env = notifySetup({ now: SUNDAY_EVENING });
  await run(env);
  env.clock.now = new Date(SUNDAY_EVENING.getTime() + 10 * 60 * 1000);
  const again = await run(env);
  assert.equal(again.sent, 0);
  assert.equal(env.email.sent.length, 2);
});

Deno.test('weekly-report: the weekly email preference is respected', async () => {
  const env = notifySetup({ now: SUNDAY_EVENING });
  env.notify.weeklyOff.add(IDS.parent1);
  await run(env);
  assert.deepEqual(
    env.email.sent.map((m) => m.to),
    ['parent2@example.com'],
  );
});

Deno.test(
  'weekly-report: nothing outside the window unless forced, nothing without email',
  async () => {
    const monday = notifySetup({ now: new Date('2026-12-07T16:00:00Z') });
    assert.equal((await run(monday)).status, 'outside_window');
    assert.equal(monday.email.sent.length, 0);
    const forced = await run(monday, { force: true });
    assert.equal(forced.sent, 2);
    assert.equal(forced.week_ending, '2026-12-06');

    const off = notifySetup({ now: SUNDAY_EVENING, email: false });
    assert.equal((await run(off)).status, 'email_off');
    assert.equal(off.notify.weekly.size, 0);
  },
);

Deno.test('weekly-report: a failed send is released and retried by the next run', async () => {
  const env = notifySetup({ now: SUNDAY_EVENING });
  const send = env.email.send.bind(env.email);
  let fail = true;
  env.email.send = (m) =>
    fail ? Promise.reject(new Error('Resend failed with status 500')) : send(m);
  const first = await run(env);
  assert.equal(first.failed, 2);
  assert.equal(env.notify.weekly.size, 0);
  assert.ok(
    env.errors.every((e) => !JSON.stringify(e).includes('@')),
    'no address in logs',
  );
  fail = false;
  assert.equal((await run(env)).sent, 2);
});

Deno.test('weekly-report: each email carries one idempotency key per parent and week', async () => {
  const env = notifySetup({ now: SUNDAY_EVENING });
  const send = env.email.send.bind(env.email);
  const failedKeys: (string | undefined)[] = [];
  let fail = true;
  env.email.send = (m) => {
    if (!fail) return send(m);
    failedKeys.push(m.idempotencyKey);
    return Promise.reject(new TypeError('fetch: no answer within 10000 ms'));
  };
  await run(env);
  fail = false;
  await run(env);
  const key1 = await weeklyEmailKey(IDS.parent1, '2026-12-06');
  const toParent1 = env.email.sent.find((m) => m.to === 'parent1@example.com')!;
  assert.equal(toParent1.idempotencyKey, key1);
  assert.ok(failedKeys.includes(key1), 'the retry of a timed-out send reuses its key');
  const toParent2 = env.email.sent.find((m) => m.to === 'parent2@example.com')!;
  assert.notEqual(toParent2.idempotencyKey, key1);
  assert.notEqual(await weeklyEmailKey(IDS.parent1, '2026-12-13'), key1, 'a new week, a new key');
  assert.match(key1, /^weekly-report\/[0-9a-f]{64}$/);
  assert.ok(!key1.includes(IDS.parent1), 'no parent id in the clear');
});

Deno.test('weekly-report: max_parents limits a run and says there is more', async () => {
  const env = notifySetup({ now: SUNDAY_EVENING });
  const first = await run(env, { max_parents: 1 });
  assert.equal(first.sent, 1);
  assert.equal(first.more, true);
  const second = await run(env, { max_parents: 1 });
  assert.equal(second.sent, 1);
  assert.equal((await run(env, { max_parents: 1 })).more, false);
});

Deno.test(
  'weekly-report: the batch size comes from app_settings when the call names none',
  async () => {
    const env = notifySetup({ now: SUNDAY_EVENING });
    env.notify.batchSize = 1;
    const first = await run(env);
    assert.equal(first.sent, 1);
    assert.equal(first.more, true);
    env.notify.batchSize = 0;
    assert.equal((await run(env)).sent, 1, 'a batch is at least one parent');
  },
);

Deno.test('weekly-report: a cron run every 5 minutes covers thousands of families', () => {
  const runs = 3 * (60 / 5);
  assert.ok(runs * DEFAULT_MAX_PARENTS >= 3_000);
  assert.ok(MAX_BATCH * EMAIL_PAUSE_MS < RUN_BUDGET_MS, 'the pauses alone fit the run budget');
});

Deno.test(
  'weekly-report: parents without active kids or without an email are skipped',
  async () => {
    const env = notifySetup({ now: SUNDAY_EVENING });
    env.notify.kids.find((k) => k.id === IDS.kid3)!.active = false;
    env.notify.parents.get(IDS.parent1)!.email = null;
    const result = await run(env);
    assert.equal(result.sent, 0);
    assert.equal(result.failed, 1);
    assert.equal((await run(env)).failed, 0, 'not picked again this week');
  },
);

Deno.test(
  'weekly-report: a run out of time stops taking parents and says there is more',
  async () => {
    const env = notifySetup({ now: SUNDAY_EVENING });
    const send = env.email.send.bind(env.email);
    // A slow first email: the clock jumps past the run's budget while it is sent.
    env.email.send = async (m) => {
      await send(m);
      env.clock.now = new Date(env.clock.now.getTime() + RUN_BUDGET_MS);
    };
    const first = await run(env);
    assert.deepEqual([first.sent, first.failed, first.more], [1, 0, true]);
    assert.equal(env.notify.weekly.size, 1, 'the parent not reached is not claimed');
    assert.equal(env.errors.length, 0);
    const second = await run(env);
    assert.deepEqual([second.sent, second.failed], [1, 0]);
    assert.equal(env.email.sent.length, 2);
  },
);

Deno.test(
  'weekly-report: with the weekly_email switch off, nothing is sent or recorded',
  async () => {
    const env = notifySetup({ now: SUNDAY_EVENING });
    withNumbers(env);
    env.notify.switchedOff.add('weekly_email');
    const result = await run(env, { force: true });
    assert.equal(result.status, 'switched_off');
    assert.equal(result.sent, 0);
    assert.equal(env.email.sent.length, 0);
    assert.equal(env.notify.weekly.size, 0, 'no parent is marked as sent');

    env.notify.switchedOff.delete('weekly_email');
    const again = await run(env);
    assert.equal(again.status, 'done');
    assert.equal(again.sent, 2, 'turned on again, the same week is still sent');
  },
);

Deno.test('weekly-report: the notifications switch does not stop the weekly email', async () => {
  const env = notifySetup({ now: SUNDAY_EVENING });
  withNumbers(env);
  env.notify.switchedOff.add('notifications');
  const result = await run(env);
  assert.equal(result.status, 'done');
  assert.equal(result.sent, 2);
});

Deno.test('weekly-report: a release that fails is tried again and never ends the run', async () => {
  for (const failures of [1, 2]) {
    const env = notifySetup({ now: SUNDAY_EVENING });
    const send = env.email.send.bind(env.email);
    env.email.send = (m) =>
      m.to === 'parent1@example.com'
        ? Promise.reject(new Error('resend.send: a recognisable failure phrase'))
        : send(m);
    const release = env.notify.releaseWeekly.bind(env.notify);
    let calls = 0;
    env.notify.releaseWeekly = (parent, week) =>
      ++calls <= failures
        ? Promise.reject(new Error('weekly_reports.delete: a recognisable failure phrase'))
        : release(parent, week);
    const result = await run(env);
    assert.deepEqual([result.sent, result.failed], [1, 1], 'the other parent has the email');
    assert.deepEqual(
      env.email.sent.map((m) => m.to),
      ['parent2@example.com'],
    );
    assert.equal(calls, 2, 'two tries, no more');
    const claimed = env.notify.weekly.has(`${IDS.parent1}:${result.week_ending}`);
    assert.equal(claimed, failures === 2);
    assert.deepEqual(
      env.errors.map((e) => e.event),
      [...(failures === 2 ? ['weekly-report.release_failed'] : []), 'weekly-report.send_failed'],
    );
    assert.ok(!JSON.stringify(env.errors).includes('recognisable'), 'no message is logged');
  }
});
