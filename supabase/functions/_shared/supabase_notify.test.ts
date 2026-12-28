// F-4 (review of 21 December 2026): the real NotifyStore reads the audience of an event whole.
// The Data API answers at most max_rows (1,000) rows per request and cuts the rest with status 200
// and no error (docs/adr/0056, 0079), so the audience comes as one JSON value, which is not cut.
// These tests run send-notification on SupabaseNotifyStore over a fake Data API that cuts every
// list of rows at 1,000 as the real one does, with 1,001 or more recipients: every recipient gets
// one inbox row from one request (B-27), an answer that failed or is no list leaves the event open
// for the next try, and a try that fails half way is finished by the next one without a second row
// for anybody.
import assert from 'node:assert/strict';
import type { SupabaseClient } from '@supabase/supabase-js';
import { spec } from '../send-notification/logic.ts';
import type { ScheduledDeps } from './scheduled.ts';
import { SupabaseNotifyStore } from './supabase_notify.ts';
import { fakeClient, json, pageOf } from './testing/data_api.ts';

const EVENT = '50000000-0000-4000-8000-000000000001';
const LESSON = '50000000-0000-4000-8000-000000000002';

const kidId = (i: number) => `60000000-0000-4000-8000-${String(i).padStart(12, '0')}`;

interface Options {
  /** Recipients of the event (kids). */
  kids: number;
  /** Answered in place of the audience. */
  audienceAnswer?: () => Response;
  /** The inbox write that fails once (0 = the first request of 500 rows). */
  failInsert?: number;
}

/** A Data API with one event, one lesson and `kids` recipients, cutting answers at MAX_ROWS. */
function fakeDataApi(options: Options) {
  const audience = Array.from({ length: options.kids }, (_, i) => ({
    user_id: kidId(i + 1),
    recipient: 'kid',
    kid_id: kidId(i + 1),
    kid_first_name: `Kid ${i + 1}`,
  }));
  const inbox = new Map<string, Record<string, unknown>>();
  const eventPatches: Record<string, unknown>[] = [];
  const audienceCalls: unknown[] = [];
  let inserts = 0;
  let failInsert = options.failInsert;

  function writeInbox(rows: Record<string, unknown>[]): Response {
    const index = inserts++;
    if (failInsert === index) {
      failInsert = undefined;
      return json(
        { code: '57014', message: 'canceling statement due to statement timeout' },
        {},
        500,
      );
    }
    const added = rows.flatMap((row) => {
      const key = `${String(row.user_id)}|${String(row.dedupe_key)}`;
      if (inbox.has(key)) return [];
      const stored = { ...row, id: crypto.randomUUID() };
      inbox.set(key, stored);
      return [stored];
    });
    return json(added);
  }

  async function handle(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname.replace('/rest/v1/', '');
    const objectWanted = (req.headers.get('accept') ?? '').includes('vnd.pgrst.object');
    if (path === 'rpc/claim_notification_events')
      return json([{ id: EVENT, kind: 'lesson_published', entity_id: LESSON, tries: 1 }]);
    // As rows the audience is cut at 1,000; as one JSON value it is whole.
    if (path === 'rpc/notification_audience') return pageOf(audience, req);
    if (path === 'rpc/notification_audience_list') {
      audienceCalls.push(await req.json());
      return options.audienceAnswer?.() ?? json(audience);
    }
    if (path === 'app_settings') return json([{ key: 'feature.notifications', value: true }]);
    if (path === 'lessons') {
      const row = { id: LESSON, title: 'Ratio and proportion' };
      return json(objectWanted ? row : [row]);
    }
    if (path === 'notifications' && req.method === 'POST')
      return writeInbox((await req.json()) as Record<string, unknown>[]);
    if (path === 'notification_events' && req.method === 'PATCH') {
      if (url.searchParams.get('id') === `eq.${EVENT}`) eventPatches.push(await req.json());
      return json([]);
    }
    if (req.method === 'DELETE') return json([]);
    return json({ code: 'PGRST000', message: `unexpected ${req.method} ${path}` }, {}, 400);
  }

  const db = fakeClient(handle);
  return { db, inbox, eventPatches, audienceCalls };
}

function deps(db: SupabaseClient) {
  const errors: string[] = [];
  const value: ScheduledDeps = {
    notify: new SupabaseNotifyStore(db),
    push: null,
    email: null,
    cronSecret: null,
    appName: 'IG-Skool',
    now: () => new Date('2026-12-21T09:00:00Z'),
    sleep: () => Promise.resolve(),
    log: { error: (event) => errors.push(event) },
  };
  return { value, errors };
}

function recipients(inbox: Map<string, Record<string, unknown>>): string[] {
  return [...inbox.values()].map((r) => String(r.user_id));
}

const closed = (patch: Record<string, unknown> | undefined) =>
  typeof patch?.processed_at === 'string' && patch.last_error === null;
const open = (patch: Record<string, unknown> | undefined) =>
  patch !== undefined && patch.claimed_at === null && !('processed_at' in patch);

Deno.test(
  'SupabaseNotifyStore: 1,001 recipients past the 1,000-row cut each get one inbox row',
  async () => {
    const api = fakeDataApi({ kids: 1001 });
    const { value } = deps(api.db);
    const stats = await spec.run(value, {});
    assert.equal(stats.failed_events, 0);
    assert.equal(stats.notifications, 1001);
    const users = recipients(api.inbox);
    assert.equal(users.length, 1001);
    assert.equal(new Set(users).size, 1001, 'nobody twice');
    assert.ok(users.includes(kidId(1001)), 'the recipient past the cut is reached');
    assert.ok(closed(api.eventPatches.at(-1)), 'the event is closed as done');
    // One request, so one run of the access rule and one moment: no page can be missed or doubled.
    assert.deepEqual(api.audienceCalls, [{ p_kind: 'lesson_published', p_entity: LESSON }]);
  },
);

Deno.test('SupabaseNotifyStore: 2,500 recipients are still one request', async () => {
  const api = fakeDataApi({ kids: 2500 });
  const stats = await spec.run(deps(api.db).value, {});
  assert.equal(stats.notifications, 2500);
  assert.equal(new Set(recipients(api.inbox)).size, 2500);
  assert.equal(api.audienceCalls.length, 1);
});

const badAnswers: [string, () => Response][] = [
  [
    'a read stopped by the statement limit',
    () => json({ code: '57014', message: 'canceling statement due to statement timeout' }, {}, 500),
  ],
  ['an answer that is no list', () => json(null)],
  [
    'an answer cut on its way',
    () => new Response('[{"user_id": "6000', { headers: { 'content-type': 'application/json' } }),
  ],
];
for (const [what, audienceAnswer] of badAnswers) {
  Deno.test(`SupabaseNotifyStore: ${what} leaves the event open`, async () => {
    const api = fakeDataApi({ kids: 1001, audienceAnswer });
    const { value, errors } = deps(api.db);
    const stats = await spec.run(value, {});
    assert.equal(stats.failed_events, 1);
    assert.equal(stats.notifications, 0);
    assert.equal(api.inbox.size, 0, 'nothing is written from an incomplete list');
    assert.ok(open(api.eventPatches.at(-1)), JSON.stringify(api.eventPatches));
    assert.deepEqual(errors, ['send-notification.event_failed']);
  });
}

Deno.test(
  'SupabaseNotifyStore: a try that fails half way is finished once by the next',
  async () => {
    const api = fakeDataApi({ kids: 1001, failInsert: 1 });
    const first = await spec.run(deps(api.db).value, {});
    assert.equal(first.failed_events, 1);
    assert.equal(api.inbox.size, 500, 'the first 500 rows were stored before the failure');
    assert.ok(open(api.eventPatches.at(-1)), 'the event is open for the next try');

    const second = await spec.run(deps(api.db).value, {});
    assert.equal(second.failed_events, 0);
    assert.equal(second.notifications, 501, 'only the rows the first try missed are new');
    const users = recipients(api.inbox);
    assert.equal(users.length, 1001);
    assert.equal(new Set(users).size, 1001);
    assert.ok(closed(api.eventPatches.at(-1)));
  },
);

Deno.test('SupabaseNotifyStore: push tokens past the 1,000-row cut are all read', async () => {
  // Tokens are not capped by the table (only register_push_token keeps ten per user).
  const users = Array.from({ length: 150 }, (_, i) => kidId(i + 1));
  const tokens = users.flatMap((user_id, u) =>
    Array.from({ length: 8 }, (_, t) => ({ user_id, token: `ExponentPushToken[u${u}t${t}]` })),
  );
  const orders: (string | null)[] = [];
  const db = fakeClient((req) => {
    orders.push(new URL(req.url).searchParams.get('order'));
    return pageOf(tokens, req);
  });
  const read = await new SupabaseNotifyStore(db).pushTokens(users);
  assert.equal(read.length, 1200);
  assert.deepEqual(new Set(orders), new Set(['user_id.asc,token.asc']));
});
