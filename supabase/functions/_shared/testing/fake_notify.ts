// In-memory NotifyStore for the Deno tests, with the same audience rules as
// notification_audience() in SQL: two families (parent1 with kid1 Laila and kid2 Omar, parent2
// with kid3 Nour), a live lesson and a draft one, attachments of every scope, and exams.
import assert from 'node:assert/strict';
import type { z } from 'zod';
import { isAccountNotice } from '@ig-skool/shared';
import { MockEmailSender } from '../email.ts';
import {
  type EventContext,
  type KidRef,
  type KidWeekData,
  MAX_EVENT_CLAIMS,
  type NewNotification,
  type NotificationEvent,
  type NotifyStore,
  type NotifySwitch,
  type PushTicketRow,
  type PushTokenRow,
  type Recipient,
  type StoredNotification,
} from '../notify_ports.ts';
import { MockPushSender } from '../push.ts';
import { createScheduledHandler, type ScheduledDeps, type ScheduledSpec } from '../scheduled.ts';
import { IDS } from './fakes.ts';

export const CRON_SECRET = 'test-cron-value-not-a-secret';

export const N = {
  lesson1: '60000000-0000-4000-8000-000000000001',
  draftLesson: '60000000-0000-4000-8000-000000000002',
  attLesson: '60000000-0000-4000-8000-000000000011',
  attClass: '60000000-0000-4000-8000-000000000012',
  attKid3: '60000000-0000-4000-8000-000000000013',
  attDraft: '60000000-0000-4000-8000-000000000014',
  examKid1: '60000000-0000-4000-8000-000000000021',
  examKid3: '60000000-0000-4000-8000-000000000022',
  signInKid1: '60000000-0000-4000-8000-000000000031',
} as const;

interface FakeKid {
  id: string;
  first_name: string;
  username: string;
  parent_id: string;
  active: boolean;
}

interface FakeAttachment {
  lesson_id: string;
  class_kids: string[] | null;
  kid_id: string | null;
}

let nextId = 0;
const newId = () => `70000000-0000-4000-8000-${String(++nextId).padStart(12, '0')}`;

export class FakeNotify implements NotifyStore {
  kids: FakeKid[] = [
    {
      id: IDS.kid1,
      first_name: 'Laila',
      username: 'kid_one',
      parent_id: IDS.parent1,
      active: true,
    },
    { id: IDS.kid2, first_name: 'Omar', username: 'kid_two', parent_id: IDS.parent1, active: true },
    {
      id: IDS.kid3,
      first_name: 'Nour',
      username: 'kid_three',
      parent_id: IDS.parent2,
      active: true,
    },
  ];
  parents = new Map<string, { email: string | null; active: boolean }>([
    [IDS.parent1, { email: 'parent1@example.com', active: true }],
    [IDS.parent2, { email: 'parent2@example.com', active: true }],
  ]);
  lessons = new Map<string, { title: string; live: boolean }>([
    [N.lesson1, { title: 'Fractions', live: true }],
    [N.draftLesson, { title: 'Draft', live: false }],
  ]);
  attachments = new Map<string, FakeAttachment>([
    [N.attLesson, { lesson_id: N.lesson1, class_kids: null, kid_id: null }],
    [N.attClass, { lesson_id: N.lesson1, class_kids: [IDS.kid1], kid_id: null }],
    [N.attKid3, { lesson_id: N.lesson1, class_kids: null, kid_id: IDS.kid3 }],
    [N.attDraft, { lesson_id: N.draftLesson, class_kids: null, kid_id: null }],
  ]);
  exams = new Map<string, { kid_id: string; title: string; score: number; max_score: number }>([
    [N.examKid1, { kid_id: IDS.kid1, title: 'Fractions exam', score: 8, max_score: 10 }],
    [N.examKid3, { kid_id: IDS.kid3, title: 'Fractions exam', score: 5, max_score: 10 }],
  ]);
  /** Attempts at an exam whose lesson or chapter is hidden (adr 0137): told to nobody. */
  hiddenExams = new Set<string>();
  /** The kid of a `kid_code_made` event, by its audit row. */
  adminCodes = new Map<string, string>();
  /** The kid of an open gift. */
  gifts = new Map<string, string>();
  /** Used kid sign-in codes and their kid. */
  signIns = new Map<string, string>([[N.signInKid1, IDS.kid1]]);
  events: (NotificationEvent & {
    processed: boolean;
    error: string | null;
    claimed_at: Date | null;
  })[] = [];
  notifications: StoredNotification[] = [];
  pushOff = new Set<string>();
  weeklyOff = new Set<string>();
  tokens: PushTokenRow[] = [];
  tickets: PushTicketRow[] = [];
  weekly = new Map<string, number>();
  week = new Map<string, KidWeekData>();
  /** audit_log rows of account changes: the person by the row's id. */
  accountChanges = new Map<string, string>();
  /** Set to make eventContext throw. */
  brokenContext = false;
  constructor(private readonly clock: () => Date) {}

  addEvent(kind: NotificationEvent['kind'], entityId: string): void {
    if (this.events.some((e) => e.kind === kind && e.entity_id === entityId)) return;
    this.events.push({
      id: newId(),
      kind,
      entity_id: entityId,
      tries: 0,
      processed: false,
      error: null,
      claimed_at: null,
    });
  }

  /** As claim_notification_events(): unclaimed, or claimed more than 5 minutes ago. */
  claimEvents(limit: number) {
    const now = this.clock();
    const stale = now.getTime() - 5 * 60 * 1000;
    const due = this.events
      .filter((e) => !e.processed && e.tries < MAX_EVENT_CLAIMS)
      .filter((e) => e.claimed_at === null || e.claimed_at.getTime() < stale)
      .slice(0, limit);
    for (const e of due) {
      e.tries++;
      e.claimed_at = now;
    }
    return Promise.resolve(
      due.map(({ id, kind, entity_id, tries }) => ({ id, kind, entity_id, tries })),
    );
  }

  eventContext(event: NotificationEvent): Promise<EventContext | null> {
    if (this.brokenContext) return Promise.reject(new Error('a recognisable database phrase'));
    const id = event.entity_id;
    if (event.kind === 'lesson_published') {
      const l = this.lessons.get(id);
      return Promise.resolve(l ? { kind: event.kind, lesson_id: id, lesson_title: l.title } : null);
    }
    if (event.kind === 'attachment_added') {
      const a = this.attachments.get(id);
      const l = a && this.lessons.get(a.lesson_id);
      return Promise.resolve(
        a && l
          ? { kind: event.kind, attachment_id: id, lesson_id: a.lesson_id, lesson_title: l.title }
          : null,
      );
    }
    if (
      event.kind === 'kid_signed_in' ||
      event.kind === 'kid_added' ||
      event.kind === 'kid_code_made' ||
      event.kind === 'gift_reached'
    ) {
      const kidId = this.kidOf(event);
      return Promise.resolve(kidId ? { kind: event.kind, kid_id: kidId } : null);
    }
    if (isAccountNotice(event.kind)) return Promise.resolve({ kind: event.kind });
    const x = this.exams.get(id);
    return Promise.resolve(
      x
        ? {
            kind: 'exam_result',
            attempt_id: id,
            lesson_id: N.lesson1,
            exam_title: x.title,
            score: x.score,
            max_score: x.max_score,
          }
        : null,
    );
  }

  private kidOf(event: NotificationEvent): string | undefined {
    if (event.kind === 'kid_added') return event.entity_id;
    if (event.kind === 'gift_reached') return this.gifts.get(event.entity_id);
    return (event.kind === 'kid_code_made' ? this.adminCodes : this.signIns).get(event.entity_id);
  }

  audience(event: NotificationEvent): Promise<Recipient[]> {
    const active = this.kids.filter((k) => k.active);
    let picked: { kid: FakeKid; withParent: boolean }[] = [];
    if (event.kind === 'lesson_published' && this.lessons.get(event.entity_id)?.live)
      picked = active.map((kid) => ({ kid, withParent: false }));
    if (event.kind === 'attachment_added') {
      const a = this.attachments.get(event.entity_id);
      if (a && this.lessons.get(a.lesson_id)?.live) {
        picked = active
          .filter((k) =>
            a.kid_id ? k.id === a.kid_id : a.class_kids ? a.class_kids.includes(k.id) : true,
          )
          .map((kid) => ({ kid, withParent: a.kid_id !== null }));
      }
    }
    if (event.kind === 'exam_result') {
      const x = this.hiddenExams.has(event.entity_id) ? undefined : this.exams.get(event.entity_id);
      picked = active.filter((k) => k.id === x?.kid_id).map((kid) => ({ kid, withParent: true }));
    }
    const out: Recipient[] = [];
    const changed = this.accountChanges.get(event.entity_id);
    if (isAccountNotice(event.kind) && changed)
      out.push({ user_id: changed, recipient: 'self', kid_id: null, kid_first_name: null });
    if (
      event.kind === 'kid_signed_in' ||
      event.kind === 'kid_added' ||
      event.kind === 'kid_code_made' ||
      event.kind === 'gift_reached'
    ) {
      const kid = active.find((k) => k.id === this.kidOf(event));
      if (kid && this.parents.get(kid.parent_id)?.active)
        out.push({
          user_id: kid.parent_id,
          recipient: 'parent',
          kid_id: kid.id,
          kid_first_name: kid.first_name,
        });
    }
    for (const { kid, withParent } of picked) {
      const base = { kid_id: kid.id, kid_first_name: kid.first_name };
      out.push({ user_id: kid.id, recipient: 'kid', ...base });
      if (withParent && this.parents.get(kid.parent_id)?.active)
        out.push({ user_id: kid.parent_id, recipient: 'parent', ...base });
    }
    return Promise.resolve(out);
  }

  insertNotifications(rows: NewNotification[]) {
    const added: StoredNotification[] = [];
    for (const row of rows) {
      const dup = this.notifications.some(
        (n) => n.user_id === row.user_id && n.dedupe_key === row.dedupe_key,
      );
      if (dup) continue;
      const stored = { ...row, id: newId() };
      this.notifications.push(stored);
      added.push(stored);
    }
    return Promise.resolve(added);
  }

  pushAllowed(userIds: string[]) {
    return Promise.resolve(new Set(userIds.filter((id) => !this.pushOff.has(id))));
  }
  pushTokens(userIds: string[]) {
    return Promise.resolve(this.tokens.filter((t) => userIds.includes(t.user_id)));
  }
  removeTokens(tokens: string[]) {
    const before = this.tokens.length;
    this.tokens = this.tokens.filter((t) => !tokens.includes(t.token));
    return Promise.resolve(before - this.tokens.length);
  }
  saveTickets(rows: Omit<PushTicketRow, 'created_at'>[]) {
    for (const r of rows) this.tickets.push({ ...r, created_at: this.clock().toISOString() });
    return Promise.resolve();
  }
  dueTickets(before: Date, limit: number) {
    return Promise.resolve(
      this.tickets.filter((t) => Date.parse(t.created_at) <= before.getTime()).slice(0, limit),
    );
  }
  deleteTickets(ids: string[]) {
    this.tickets = this.tickets.filter((t) => !ids.includes(t.ticket_id));
    return Promise.resolve();
  }
  finishEvent(id: string, error: string | null, giveUp: boolean) {
    const e = this.events.find((x) => x.id === id)!;
    e.error = error;
    if (error === null || giveUp) e.processed = true;
    else e.claimed_at = null;
    return Promise.resolve();
  }
  releaseEvent(event: NotificationEvent) {
    const e = this.events.find((x) => x.id === event.id && x.tries === event.tries);
    if (e && !e.processed) {
      e.tries--;
      e.claimed_at = null;
    }
    return Promise.resolve();
  }
  closeAbandonedEvents(claimedBefore: Date, error: string) {
    const stuck = this.events.filter(
      (e) =>
        !e.processed &&
        e.tries >= MAX_EVENT_CLAIMS &&
        e.claimed_at !== null &&
        e.claimed_at.getTime() < claimedBefore.getTime(),
    );
    for (const e of stuck) {
      e.processed = true;
      e.error = error;
    }
    return Promise.resolve(stuck.length);
  }
  pruneEvents() {
    return Promise.resolve();
  }

  weeklyCandidates(week: string, limit: number) {
    const ids = [...this.parents.entries()]
      .filter(([id, p]) => p.active && !this.weeklyOff.has(id) && !this.weekly.has(`${id}:${week}`))
      .filter(([id]) => this.kids.some((k) => k.parent_id === id && k.active))
      .map(([id]) => id);
    return Promise.resolve(ids.slice(0, limit));
  }
  claimWeekly(parentId: string, week: string, kids: number) {
    const key = `${parentId}:${week}`;
    if (this.weekly.has(key)) return Promise.resolve(false);
    this.weekly.set(key, kids);
    return Promise.resolve(true);
  }
  releaseWeekly(parentId: string, week: string) {
    this.weekly.delete(`${parentId}:${week}`);
    return Promise.resolve();
  }
  parentEmail(parentId: string) {
    return Promise.resolve(this.parents.get(parentId)?.email ?? null);
  }
  activeKids(parentId: string): Promise<KidRef[]> {
    return Promise.resolve(
      this.kids
        .filter((k) => k.parent_id === parentId && k.active)
        .map((k) => ({ id: k.id, first_name: k.first_name })),
    );
  }
  kidWeek(kidIds: string[]) {
    return Promise.resolve(kidIds.flatMap((id) => (this.week.has(id) ? [this.week.get(id)!] : [])));
  }
  /** app_settings `weekly_report.batch_size`; null: unset. */
  batchSize: number | null = null;
  weeklyBatchSize() {
    return Promise.resolve(this.batchSize);
  }
  /** Feature switches stored as off; every other switch reads as on (its default). */
  switchedOff = new Set<NotifySwitch>();
  featureOn(name: NotifySwitch) {
    return Promise.resolve(!this.switchedOff.has(name));
  }
}

export interface NotifyEnv {
  notify: FakeNotify;
  push: MockPushSender;
  email: MockEmailSender;
  deps: ScheduledDeps;
  errors: { event: string; data?: Record<string, unknown> }[];
  clock: { now: Date };
}

export function notifySetup(
  options: { push?: boolean; email?: boolean; now?: Date } = {},
): NotifyEnv {
  const clock = { now: options.now ?? new Date('2026-12-06T16:05:00Z') };
  const notify = new FakeNotify(() => new Date(clock.now));
  const push = new MockPushSender();
  const email = new MockEmailSender();
  const errors: NotifyEnv['errors'] = [];
  const deps: ScheduledDeps = {
    notify,
    push: options.push === false ? null : push,
    email: options.email === false ? null : email,
    cronSecret: CRON_SECRET,
    appName: 'IG-Skool',
    now: () => new Date(clock.now),
    sleep: () => Promise.resolve(),
    log: { error: (event, data) => errors.push({ event, data }) },
  };
  return { notify, push, email, deps, errors, clock };
}

export async function callScheduled<S extends z.ZodType, O>(
  spec: ScheduledSpec<S, O>,
  env: NotifyEnv,
  body: unknown,
  init: { token?: string | null; method?: string; rawBody?: string } = {},
): Promise<{ status: number; body: { data?: O; error?: { code: string; message: string } } }> {
  const token = init.token === undefined ? CRON_SECRET : init.token;
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  const method = init.method ?? 'POST';
  const res = await createScheduledHandler(
    spec,
    () => env.deps,
  )(
    new Request('http://localhost/fn', {
      method,
      headers,
      body: method === 'GET' ? undefined : (init.rawBody ?? JSON.stringify(body)),
    }),
  );
  return { status: res.status, body: await res.json() };
}

/** The abuse cases of a scheduled function: only the cron secret gets in. */
export function scheduledAbuseTests<S extends z.ZodType, O>(
  spec: ScheduledSpec<S, O>,
  body: Record<string, unknown>,
  touched: (env: NotifyEnv) => boolean,
): void {
  const name = spec.name;
  Deno.test(`${name}: refuses callers without the cron secret, users included`, async () => {
    // User access tokens of every role, strong and weak, and a wrong or missing secret.
    for (const token of [
      null,
      'admin:aal2',
      'parent1:aal2',
      'kid1:aal1',
      'teacher:aal1',
      'wrong',
    ]) {
      const env = notifySetup();
      const res = await callScheduled(spec, env, body, { token });
      assert.equal(res.status, 401, String(token));
      assert.equal(res.body.error?.code, 'unauthenticated');
      assert.equal(touched(env), false, String(token));
    }
  });
  Deno.test(`${name}: refuses every call while CRON_SECRET is not set`, async () => {
    const env = notifySetup();
    env.deps.cronSecret = null;
    assert.equal((await callScheduled(spec, env, body)).status, 401);
    assert.equal(touched(env), false);
  });
  Deno.test(`${name}: refuses unknown fields, bad JSON, oversized bodies and GET`, async () => {
    const env = notifySetup();
    const codes = [
      await callScheduled(spec, env, { ...body, user_id: IDS.parent2 }),
      await callScheduled(spec, env, null, { rawBody: '{not json' }),
      await callScheduled(spec, env, { ...body, padding: 'x'.repeat(20_000) }),
      await callScheduled(spec, env, null, { method: 'GET' }),
    ].map((r) => r.body.error?.code);
    assert.deepEqual(codes, ['bad_request', 'bad_request', 'bad_request', 'bad_request']);
    assert.equal(touched(env), false);
  });
}
