// W20 abuse suite on the local stack: an attacker with a valid account of each role tries to
// read or change what is not theirs, beat the exam clock, use dead or weak sessions, send bad
// input, forge a webhook, upload what is not allowed, and leave traces after account deletion.
import assert from 'node:assert/strict';
import {
  addTotp,
  admin,
  anonClient,
  callFn,
  captchaToken,
  kidCode,
  kidCodeSignIn,
  consentVersion,
  makeKid,
  makeUser,
  PASSWORD,
  type Person,
  sql,
  strong,
  totp,
  unique,
  URL,
  verifyStep,
  ANON,
  wrongKidCode,
  kidEmail,
} from './helpers.ts';
import type { SupabaseClient } from '@supabase/supabase-js';
import { hmacSha256Hex } from '../_shared/mux_crypto.ts';

const LESSON = '00000000-0000-4000-8300-000000000001';
const QUIZ = '00000000-0000-4000-8500-000000000001';
const EXAM = '00000000-0000-4000-8500-000000000002';
const KEY_FIELDS =
  /answer_key|"solution_md"|solution_figure|figure_source|"correct_choice"|"accepted"|"correct"\s*:/;

interface Family {
  parent: Person;
  kidId: string;
  username: string;
  kid: SupabaseClient;
  /** The parent's authenticator secret. */
  secret: string;
}

/** A parent with a strong session and one kid signed in on a registered device. */
async function family(): Promise<Family> {
  const { parent, kidId, username, secret } = await makeKid('abuse');
  const kid = await registeredKid(parent, kidId, `device-${unique('d')}`);
  return { parent, kidId, username, kid, secret };
}

/** The kid signed in with a new code from the parent: the code is the only key (W27). */
async function registeredKid(
  parent: Person,
  kidId: string,
  device: string,
): Promise<SupabaseClient> {
  const signedIn = await kidCodeSignIn(await kidCode(parent, kidId), device);
  assert.equal(signedIn.answer.status, 200, JSON.stringify(signedIn.answer.body));
  return signedIn.client;
}

async function accessToken(client: SupabaseClient): Promise<string> {
  const { data } = await client.auth.getSession();
  return data.session!.access_token;
}

/** A REST read and an RPC with a raw token, as an attacker who kept it would send them. */
async function withToken(token: string, path: string, init: RequestInit = {}): Promise<Response> {
  return await fetch(`${URL}${path}`, {
    ...init,
    headers: {
      apikey: ANON,
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
    },
  });
}

async function fnWithToken(token: string, name: string, body: unknown) {
  const res = await withToken(token, `/functions/v1/${name}`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

Deno.test(
  'abuse: another family is out of reach by id, in tables, views, RPCs and functions',
  async () => {
    const a = await family();
    const b = await family();
    const started = await callFn(b.kid, 'start-attempt', { assessment_id: QUIZ });
    const attemptId = (started.body.data?.attempt as { id: string }).id;
    // A quiz closes by its answers (adr 0050, addendum of 20 December): answer each question.
    const questions = started.body.data?.questions as {
      question_id: string;
      type: string;
      options: { id: string }[] | null;
    }[];
    for (const q of questions) {
      const answer = q.type === 'mcq' ? { choice: q.options?.[0]?.id ?? '' } : { text: '1' };
      const res = await callFn(b.kid, 'answer-question', {
        attempt_id: attemptId,
        question_id: q.question_id,
        answer,
      });
      assert.equal(res.status, 200, JSON.stringify(res.body));
    }

    for (const [table, column] of [
      ['profiles', 'id'],
      ['attempts', 'kid_id'],
      ['lesson_progress', 'kid_id'],
      ['kid_sessions', 'kid_id'],
      ['v_attempt_history', 'kid_id'],
      ['v_lesson_grades', 'kid_id'],
    ]) {
      const { data, error } = await a.parent.client.from(table).select('*').eq(column, b.kidId);
      assert.equal(error, null, table);
      assert.deepEqual(data, [], `${table} of another family`);
    }
    // Not `*` here: recorded_by, the id of the administrator who recorded a consent, is refused to
    // everyone who signs in (adr 0130). The other columns are readable, and only for the own family.
    const consents = (columns: string, kid: string) =>
      a.parent.client.from('consents').select(columns).eq('kid_id', kid);
    assert.equal((await consents('*', a.kidId)).error?.code, '42501', 'recorded_by is refused');
    const columns = 'id, parent_id, kid_id, text_version, accepted_at, text_sha256, method';
    const own = await consents(columns, a.kidId);
    assert.equal(own.error, null, 'a parent reads their own consent');
    assert.equal(own.data?.length, 1);
    const theirs = await consents(columns, b.kidId);
    assert.equal(theirs.error, null);
    assert.deepEqual(theirs.data, [], 'consents of another family');
    const rpc = await a.parent.client.rpc('kid_attempt_history', { p_kid: b.kidId });
    assert.equal(rpc.error?.code, '42501');
    for (const [name, body] of [
      ['delete-kid', { kid_id: b.kidId }],
      ['device-code', { kid_id: b.kidId }],
      ['update-kid', { kid_id: b.kidId, first_name: 'Hacked' }],
      ['get-attempt-review', { attempt_id: attemptId }],
    ] as const) {
      const res = await callFn(a.parent.client, name, body);
      assert.equal(res.body.error?.code, 'not_found', `${name}: ${JSON.stringify(res.body)}`);
    }
    // The other kid's attempt is not even visible to a sibling-less kid of another family.
    const review = await callFn(a.kid, 'get-attempt-review', { attempt_id: attemptId });
    assert.equal(review.body.error?.code, 'not_found');
    const answer = await callFn(a.kid, 'submit-attempt', { attempt_id: attemptId });
    assert.equal(answer.body.error?.code, 'not_found');
  },
);

Deno.test('abuse: nobody raises their own role or takes a kid', async () => {
  const a = await family();
  const self = await a.parent.client
    .from('profiles')
    .update({ role: 'admin' })
    .eq('id', a.parent.id)
    .select();
  assert.notEqual(self.error, null, 'role is not a column clients may write');
  const adopt = await a.kid.from('profiles').update({ parent_id: a.kidId }).eq('id', a.kidId);
  assert.notEqual(adopt.error, null);
  const setRole = await callFn(a.parent.client, 'set-role', {
    user_id: a.parent.id,
    role: 'admin',
  });
  assert.equal(setRole.body.error?.code, 'forbidden');
  const { data } = await admin.from('profiles').select('role').eq('id', a.parent.id).single();
  assert.equal(data?.role, 'parent');
});

Deno.test(
  'abuse: no key or solution reaches a kid, parent or teacher before submission',
  async () => {
    const a = await family();
    for (const client of [a.kid, a.parent.client]) {
      const keys = await client.from('question_keys').select('*');
      assert.deepEqual(keys.data ?? [], [], 'question_keys');
      const questions = await client.from('questions').select('*');
      assert.deepEqual(questions.data ?? [], [], 'questions');
    }
    const exam = await callFn(a.kid, 'start-attempt', { assessment_id: EXAM });
    assert.equal(exam.status, 200, JSON.stringify(exam.body));
    assert.doesNotMatch(JSON.stringify(exam.body), KEY_FIELDS, 'start-attempt of an exam');
    const attemptId = (exam.body.data?.attempt as { id: string }).id;
    const early = await callFn(a.kid, 'get-attempt-review', { attempt_id: attemptId });
    assert.equal(early.body.error?.code, 'conflict');
    assert.doesNotMatch(JSON.stringify(early.body), KEY_FIELDS, 'the refusal');
    const parentEarly = await callFn(a.parent.client, 'get-attempt-review', {
      attempt_id: attemptId,
    });
    assert.equal(parentEarly.body.error?.code, 'conflict', 'a parent cannot read it for the kid');
    // A wrong answer shape is refused without echoing the key.
    const bad = await callFn(a.kid, 'submit-attempt', {
      attempt_id: attemptId,
      answers: [{ question_id: crypto.randomUUID(), answer: { text: 1 } }],
    });
    assert.equal(bad.body.error?.code, 'bad_request');
    assert.doesNotMatch(JSON.stringify(bad.body), KEY_FIELDS);
    // A blank first attempt shows the score and the marking, but no key or solution (W32).
    await callFn(a.kid, 'submit-attempt', { attempt_id: attemptId, answers: [] });
    for (const client of [a.kid, a.parent.client]) {
      const first = await callFn(client, 'get-attempt-review', { attempt_id: attemptId });
      assert.equal(first.status, 200, JSON.stringify(first.body));
      assert.doesNotMatch(JSON.stringify(first.body), KEY_FIELDS, 'before the last attempt');
    }
    const feedback = await a.kid.from('attempt_answers').select('feedback');
    assert.notEqual(feedback.error, null, 'the feedback column is not readable by clients');
    // After the last allowed attempt the solutions open for every attempt.
    const last = await callFn(a.kid, 'start-attempt', { assessment_id: EXAM });
    const lastId = (last.body.data?.attempt as { id: string }).id;
    await callFn(a.kid, 'submit-attempt', { attempt_id: lastId, answers: [] });
    const after = await callFn(a.kid, 'get-attempt-review', { attempt_id: attemptId });
    assert.match(JSON.stringify(after.body), /solution_md/);
  },
);

Deno.test(
  'abuse: the exam clock and attempt limit hold against replays, races and clocks',
  async () => {
    const a = await family();
    // Five starts at once: one attempt.
    const starts = await Promise.all(
      Array.from({ length: 5 }, () => callFn(a.kid, 'start-attempt', { assessment_id: EXAM })),
    );
    const ids = new Set(
      starts.map((s) => (s.body.data?.attempt as { id: string } | undefined)?.id),
    );
    assert.equal(ids.size, 1, JSON.stringify(starts.map((s) => s.body)));
    const attemptId = [...ids][0]!;
    // The deadline is the server's: past it and its grace, a submission is stored as expired,
    // whatever time the phone believes it is.
    await sql(
      `update public.attempts set deadline_at = now() - interval '5 minutes' where id = '${attemptId}'`,
    );
    const late = await Promise.all(
      Array.from({ length: 3 }, () =>
        callFn(a.kid, 'submit-attempt', { attempt_id: attemptId, answers: [] }),
      ),
    );
    for (const res of late)
      assert.equal((res.body.data?.attempt as { status: string }).status, 'expired');
    // Replays of a closed attempt change nothing.
    const again = await callFn(a.kid, 'submit-attempt', { attempt_id: attemptId, answers: [] });
    assert.equal((again.body.data?.attempt as { status: string }).status, 'expired');
    // Second and last attempt, then the limit.
    const second = await callFn(a.kid, 'start-attempt', { assessment_id: EXAM });
    const secondId = (second.body.data?.attempt as { id: string }).id;
    assert.notEqual(secondId, attemptId);
    const submits = await Promise.all(
      Array.from({ length: 4 }, () =>
        callFn(a.kid, 'submit-attempt', { attempt_id: secondId, answers: [] }),
      ),
    );
    assert.ok(
      submits.every((s) => s.status === 200),
      JSON.stringify(submits.map((s) => s.body)),
    );
    const third = await callFn(a.kid, 'start-attempt', { assessment_id: EXAM });
    assert.equal(third.body.error?.code, 'conflict');
    const count = await sql(
      `select count(*) from public.attempts where kid_id = '${a.kidId}' and assessment_id = '${EXAM}'`,
    );
    assert.equal(count, '2');
  },
);

Deno.test(
  'abuse: signed-out, first-step, unregistered and replaced sessions get nothing',
  async () => {
    const a = await family();
    // A parent who signed out: the kept access token is still signed, but dead.
    const kept = await accessToken(a.parent.client);
    await a.parent.client.auth.signOut();
    const rows = await withToken(kept, `/rest/v1/attempts?kid_id=eq.${a.kidId}&select=id`);
    assert.deepEqual(await rows.json(), []);
    assert.equal((await fnWithToken(kept, 'device-code', { kid_id: a.kidId })).status, 401);

    // An adult who passed only the first step.
    const weak = await makeUser('parent');
    assert.equal(await strong(weak.client), false);
    const code = await callFn(weak.client, 'delete-family', { confirm: 'DELETE' });
    assert.equal(code.body.error?.code, 'weak_session');

    // A kid session that is not the registered one (made here as Auth would, without a code).
    const other = await unregisteredKidSession(a.kidId);
    assert.equal(await strong(other.client), false);
    const start = await callFn(other.client, 'start-attempt', { assessment_id: QUIZ });
    assert.equal(start.body.error?.code, 'weak_session');
    const progress = await other.client.from('lesson_progress').select('*');
    assert.deepEqual(progress.data ?? [], []);
    const own = await other.client.from('profiles').select('id, role');
    assert.deepEqual(own.data, [{ id: a.kidId, role: 'kid' }], 'only the own profile row');

    // One device per kid: registering a second device signs the first one out.
    const firstToken = await accessToken(a.kid);
    const parentAgain = await makeUserLike(a);
    await registeredKid(parentAgain, a.kidId, `device-${unique('d')}`);
    assert.equal(await strong(a.kid), false, 'the first device lost its session');
    assert.equal(
      (await fnWithToken(firstToken, 'start-attempt', { assessment_id: QUIZ })).status,
      401,
    );
  },
);

/** The family's parent signed in again (the test above signed the first client out). */
async function makeUserLike(f: Family): Promise<Person> {
  const client = anonClient();
  const res = await client.auth.signInWithPassword({
    email: f.parent.email,
    password: PASSWORD,
    options: { captchaToken },
  });
  assert.equal(res.error, null);
  // The step used at set-up is spent: the next one signs in.
  const verified = await verifyStep(client, 'totp', await totp(f.secret, Date.now() + 30_000));
  assert.equal(verified.status, 200, JSON.stringify(verified.body));
  return { ...f.parent, client };
}

/**
 * A live kid session that kid-sign-in never registered: the test makes it with the service role
 * as Auth would for any sign-in, to prove the database gives it nothing.
 */
async function unregisteredKidSession(kidId: string): Promise<{ client: SupabaseClient }> {
  const link = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email: await kidEmail(kidId),
  });
  assert.equal(link.error, null);
  const client = anonClient();
  const verified = await client.auth.verifyOtp({
    token_hash: String(link.data.properties?.hashed_token),
    type: 'magiclink',
  });
  assert.equal(verified.error, null);
  return { client };
}

Deno.test('abuse: kid codes sent at once cannot pass the device limit or work twice', async () => {
  const a = await family();
  const right = await kidCode(a.parent, a.kidId);
  const guesses = await Promise.all(
    Array.from({ length: 8 }, () => kidCodeSignIn(wrongKidCode(right), 'guessing-device-0001')),
  );
  const codes = guesses.map((g) => g.answer.body.error?.code);
  assert.equal(codes.filter((c) => c === 'code_invalid').length, 5, codes.join());
  const late = await kidCodeSignIn(right, 'guessing-device-0001');
  assert.equal(late.answer.body.error?.code, 'rate_limited');
  // The right code from two devices at once: one session, never two.
  const both = await Promise.all([
    kidCodeSignIn(right, 'racing-device-00000001'),
    kidCodeSignIn(right, 'racing-device-00000002'),
  ]);
  assert.deepEqual(both.map((r) => r.answer.status).sort(), [200, 422]);
  assert.equal(
    await sql(`select count(*) from auth.sessions where user_id = '${a.kidId}'`),
    '1',
    'the loser was signed out and the first device too',
  );
});

Deno.test('abuse: two create-kid calls at once at the family limit make one kid', async () => {
  const { parent } = await makeKid('limit');
  const version = await consentVersion(parent);
  const addAs = (username: string) =>
    callFn(parent.client, 'create-kid', {
      first_name: 'Omar',
      username,
      school_year: 7,
      consent_text_version: version,
    });
  const add = (name: string) => addAs(unique(name));
  for (let i = 0; i < 7; i++) assert.equal((await add(`fill${i}`)).status, 200);
  // The same request twice at once and once more (a double tap, a lost answer): one kid.
  const twice = unique('twice');
  const same = [...(await Promise.all([addAs(twice), addAs(twice)])), await addAs(twice)];
  assert.deepEqual(
    same.map((r) => [r.status, r.body]),
    same.map(() => [200, same[0]?.body]),
  );
  const both = await Promise.all([add('race_a'), add('race_b')]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
  assert.equal(
    await sql(`select count(*) from public.profiles where parent_id = '${parent.id}'`),
    '10',
  );
  assert.equal(
    await sql(
      `select count(*) from auth.users where raw_app_meta_data ->> 'parent_id' = '${parent.id}'`,
    ),
    '10',
    'the refused call left no Auth user behind',
  );
});

Deno.test('abuse: oversized, malformed and unknown input is refused', async () => {
  const a = await family();
  const huge = await callFn(a.kid, 'start-attempt', {
    assessment_id: QUIZ,
    padding: 'x'.repeat(20_000),
  });
  assert.equal(huge.body.error?.code, 'bad_request');
  const extra = await callFn(a.kid, 'start-attempt', { assessment_id: QUIZ, kid_id: a.kidId });
  assert.equal(extra.body.error?.code, 'bad_request');
  const token = await accessToken(a.kid);
  const res = await withToken(token, '/functions/v1/start-attempt', {
    method: 'POST',
    body: '{"assessment_id": ',
  });
  assert.equal(res.status, 400);
  const body = await res.text();
  assert.doesNotMatch(body, /stack|at file:|Error:/, 'no internal details');
});

// The e2e job sets MUX_WEBHOOK_SECRET alone (no Mux API keys), so mux-webhook checks signatures
// while every other video function still answers not_configured and nothing reaches Mux.
Deno.test('abuse: a forged or stale Mux webhook is refused at its signature', async () => {
  const secret = Deno.env.get('E2E_MUX_WEBHOOK_SECRET');
  assert.ok(secret, 'set E2E_MUX_WEBHOOK_SECRET (see the e2e job in ci.yml)');
  const before = await sql(`select coalesce(max(status::text), '') from public.lesson_videos`);
  const event = JSON.stringify({
    type: 'video.asset.ready',
    data: { id: 'forged-asset', upload_id: 'forged-upload', playback_ids: [] },
  });
  const now = Math.floor(Date.now() / 1000);
  const sign = async (t: number, body: string, key = secret) =>
    `t=${t},v1=${await hmacSha256Hex(key, `${t}.${body}`)}`;
  const post = async (signature: string | null, body = event) => {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (signature) headers['mux-signature'] = signature;
    const res = await fetch(`${URL}/functions/v1/mux-webhook`, { method: 'POST', headers, body });
    return { status: res.status, body: await res.json() };
  };
  const forged: [string, string | null][] = [
    ['no signature', null],
    ['a made-up signature', `t=${now},v1=${'0'.repeat(64)}`],
    ['signed with another secret', await sign(now, event, 'a guessed webhook phrase')],
    ['a stale timestamp', await sign(now - 600, event)],
  ];
  for (const [what, signature] of forged) {
    const res = await post(signature);
    assert.equal(res.status, 401, what);
    assert.equal(res.body.error?.code, 'unauthenticated', what);
  }
  assert.equal(
    await sql(`select coalesce(max(status::text), '') from public.lesson_videos`),
    before,
  );

  // A correctly signed event passes the check: an unknown type is acknowledged and ignored.
  const ping = JSON.stringify({ type: 'video.e2e.ping', data: {} });
  const signed = await post(await sign(now, ping), ping);
  assert.equal(signed.status, 200, JSON.stringify(signed.body));
  assert.deepEqual(signed.body.data, { handled: false, action: 'ignored' });
});

Deno.test('abuse: storage refuses files of the wrong type, name or person', async () => {
  const editor = await makeUser('editor');
  await addTotp(editor.client);
  const page = new Blob(['<script>alert(1)</script>'], { type: 'text/html' });
  const asImage = await editor.client.storage
    .from('question-images')
    .upload(`${crypto.randomUUID()}.png`, page, { contentType: 'text/html' });
  assert.notEqual(asImage.error, null, 'html is not an image');
  const png = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], { type: 'image/png' });
  const badName = await editor.client.storage
    .from('question-images')
    .upload('../other/evil.png', png, { contentType: 'image/png' });
  assert.notEqual(badName.error, null, 'names are uuids only');
  const direct = await editor.client.storage
    .from('attachments')
    .upload(`${LESSON}/x.pdf`, png, { contentType: 'application/pdf' });
  assert.notEqual(direct.error, null, 'attachments only through attachment-url');
  const a = await family();
  const kidUpload = await a.kid.storage
    .from('captions')
    .upload(`${LESSON}/x.vtt`, new Blob(['WEBVTT'], { type: 'text/vtt' }), {
      contentType: 'text/vtt',
    });
  assert.notEqual(kidUpload.error, null, 'a kid uploads nothing');
});

Deno.test(
  'abuse: delete-family leaves no row, user, session, token or file of the family',
  async () => {
    const f = await family();
    const pushToken = `ExponentPushToken[${unique('t')}]`;
    const reg = await f.kid.rpc('register_push_token', { p_token: pushToken, p_platform: 'ios' });
    assert.equal(reg.error, null);
    await callFn(f.kid, 'start-attempt', { assessment_id: QUIZ });
    // A file a teacher left for this kid, stored and referenced as attachment-url would.
    const path = `${LESSON}/${crypto.randomUUID()}/note.pdf`;
    const up = await admin.storage
      .from('attachments')
      .upload(path, new Blob(['%PDF-1.4'], { type: 'application/pdf' }), {
        contentType: 'application/pdf',
      });
    assert.equal(up.error, null, JSON.stringify(up.error));
    await sql(
      `insert into public.attachments (lesson_id, kid_id, created_by, kind, storage_path, file_name, content_type, size_bytes)
     values ('${LESSON}', '${f.kidId}', '00000000-0000-4000-8000-000000000003', 'file', '${path}', 'note.pdf', 'application/pdf', 8)`,
    );

    const res = await callFn(f.parent.client, 'delete-family', { confirm: 'DELETE' });
    assert.equal(res.status, 200, JSON.stringify(res.body));

    const ids = `'${f.parent.id}', '${f.kidId}'`;
    // Every uuid column of every table in public and auth, but audit_log (ids only, kept).
    const leftover = await sql(`
    create function pg_temp.naming(p_ids uuid[]) returns text language plpgsql as $f$
    declare c record; n bigint; found text := '';
    begin
      for c in select a.table_schema, a.table_name, a.column_name from information_schema.columns a
        join information_schema.tables t on t.table_schema = a.table_schema and t.table_name = a.table_name
        where a.table_schema in ('public', 'auth') and a.data_type = 'uuid'
          and t.table_type = 'BASE TABLE' and a.table_name <> 'audit_log'
      loop
        execute format('select count(*) from %I.%I where %I = any ($1)', c.table_schema, c.table_name, c.column_name)
          into n using p_ids;
        if n > 0 then found := found || c.table_schema || '.' || c.table_name || '.' || c.column_name || ' '; end if;
      end loop;
      return found;
    end $f$;
    select pg_temp.naming(array['${f.parent.id}', '${f.kidId}']::uuid[]);`);
    assert.equal(leftover, '', `rows still name the family: ${leftover}`);
    assert.equal(
      await sql(`select count(*) from auth.audit_log_entries where payload::text like '%${f.kidId}%'
               or payload::text like '%${f.parent.id}%' or payload::text ilike '%${f.parent.email}%'
               or payload::text ilike '%${f.username}@%'`),
      '0',
      "Auth's audit trail",
    );
    assert.equal(
      await sql(`select count(*) from public.push_tokens where token = '${pushToken}'`),
      '0',
    );
    const audit = await sql(
      `select coalesce(string_agg(data::text, ' '), '') from public.audit_log
     where actor_id in (${ids}) or entity_id in ('${f.parent.id}', '${f.kidId}')`,
    );
    assert.doesNotMatch(audit, /@|Sam|kid[a-z0-9]{6,}/i, 'audit_log keeps ids only');
    // The kid's file is queued, and storage-cleanup's batch lists it for removal at once.
    assert.equal(
      await sql(`select count(*) from public.storage_deletions where path = '${path}'`),
      '1',
    );
    assert.equal(
      await sql(`select count(*) from public.storage_cleanup_batch(1000) where path = '${path}'`),
      '1',
    );
    const gone = await admin.auth.admin.getUserById(f.kidId);
    assert.equal(gone.data.user, null);
  },
);

Deno.test(
  'abuse: Supabase MFA is off, so no factor or aal2 is reachable through Auth',
  async () => {
    const user = await makeUser('parent');
    const enrolled = await user.client.auth.mfa.enroll({ factorType: 'totp' });
    assert.notEqual(enrolled.error, null, 'no TOTP factor can be enrolled');
    const phone = await user.client.auth.mfa.enroll({ factorType: 'phone', phone: '+15555550199' });
    assert.notEqual(phone.error, null, 'no phone factor either');
    assert.equal(
      await sql(`select count(*) from auth.mfa_factors where user_id = '${user.id}'`),
      '0',
    );
    assert.equal(await strong(user.client), false, 'the password alone stays weak');
  },
);
