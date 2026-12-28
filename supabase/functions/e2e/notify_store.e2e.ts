// send-notification's own queries against the real database (adr 0089): handing an unreached
// event back and closing an abandoned one. The unit tests run them on a fake store only.
import assert from 'node:assert/strict';
import { MAX_EVENT_CLAIMS } from '../_shared/notify_ports.ts';
import { SupabaseNotifyStore } from '../_shared/supabase_notify.ts';
import { ABANDONED_AFTER_MS, ABANDONED_ERROR } from '../send-notification/logic.ts';
import { admin, sql, unique } from './helpers.ts';

const store = new SupabaseNotifyStore(admin);
// No scheduled send-notification run can claim these events meanwhile: pg_cron calls the
// function only through invoke_scheduled_function(), which does nothing while the Vault secrets
// project_url and cron_secret are missing, and the e2e stack never sets them.

/** An open event of the kind the tests never raise otherwise, claimed `ago` ago with `tries`. */
async function claimedEvent(tries: number, ago: string): Promise<string> {
  return await sql(
    `insert into public.notification_events (kind, entity_id, tries, claimed_at)
     values ('lesson_published', gen_random_uuid(), ${tries}, now() - interval '${ago}')
     returning id`,
  );
}

function state(id: string): Promise<string> {
  return sql(
    `select tries || ':' || (claimed_at is null)::text || ':' || (processed_at is not null)::text
            || ':' || coalesce(last_error, '-')
     from public.notification_events where id = '${id}'`,
  );
}

Deno.test('notify store: releaseEvent hands back only the claim it was given', async () => {
  const id = await claimedEvent(2, '1 minute');
  await store.releaseEvent({ id, kind: 'lesson_published', entity_id: id, tries: 2 });
  assert.equal(await state(id), '1:true:false:-', 'unclaimed with its try taken back');

  // A later claim (another run) holds it with 3 tries: a release of the older claim is a no-op.
  await sql(
    `update public.notification_events set tries = 3, claimed_at = now() where id = '${id}'`,
  );
  await store.releaseEvent({ id, kind: 'lesson_published', entity_id: id, tries: 2 });
  assert.equal(await state(id), '3:false:false:-');

  await sql(`update public.notification_events set processed_at = now() where id = '${id}'`);
  await store.releaseEvent({ id, kind: 'lesson_published', entity_id: id, tries: 3 });
  assert.equal(await state(id), '3:false:true:-', 'a closed event is never reopened');
  await sql(`delete from public.notification_events where id = '${id}'`);
});

Deno.test('notify store: closeAbandonedEvents closes only events at their last try', async () => {
  const stuck = await claimedEvent(MAX_EVENT_CLAIMS, '2 hours');
  const recent = await claimedEvent(MAX_EVENT_CLAIMS, '10 minutes');
  const retrying = await claimedEvent(MAX_EVENT_CLAIMS - 1, '2 minutes');
  const before = new Date(Date.now() - ABANDONED_AFTER_MS);
  const closed = await store.closeAbandonedEvents(before, ABANDONED_ERROR);
  assert.ok(closed >= 1, `closed ${closed}`);
  assert.equal(await state(stuck), `${MAX_EVENT_CLAIMS}:false:true:${ABANDONED_ERROR}`);
  assert.equal(await state(recent), `${MAX_EVENT_CLAIMS}:false:false:-`);
  assert.equal(await state(retrying), `${MAX_EVENT_CLAIMS - 1}:false:false:-`);
  await sql(
    `delete from public.notification_events where id in ('${stuck}', '${recent}', '${retrying}')`,
  );
});

const SEED_LESSON = '00000000-0000-4000-8300-000000000001';

/** The family kid limit (family.max_kids, 10) holds for SQL inserts too: a trigger keeps it. */
const KIDS_PER_FAMILY = 10;

/** `kids` kids in families of ten, made by SQL as the database owner (no function, no email). */
async function manyKids(kids: number): Promise<string> {
  const tag = unique('aud');
  const users = (rows: string) =>
    `insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
     select '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', ${rows}`;
  const families = Math.ceil(kids / KIDS_PER_FAMILY);
  await sql(
    `${users(`'${tag}-p' || n || '@test.invalid', '{"role":"parent"}'::jsonb, '{}'::jsonb, now(), now()
      from generate_series(1, ${families}) n`)};
     ${users(`'kid-' || replace(gen_random_uuid()::text, '-', '') || '@kids.igskool.invalid',
      jsonb_build_object('role', 'kid', 'username', '${tag}_' || g, 'parent_id', p.id, 'display_name', 'Kid ' || g),
      '{}'::jsonb, now(), now()
      from generate_series(1, ${kids}) g
      join auth.users p on p.email = '${tag}-p' || ((g - 1) / ${KIDS_PER_FAMILY} + 1) || '@test.invalid'`)}`,
  );
  return tag;
}

// F-4: the real Data API cuts every list of rows at max_rows (1,000). A new lesson names every kid, so
// past 1,000 kids on the stack only an answer that is one JSON value reaches them all.
Deno.test('notify store: the audience of a new lesson is read whole past 1,000 kids', async () => {
  assert.equal(
    await sql(
      `select public.lesson_completable('${SEED_LESSON}') and public.lesson_is_live('${SEED_LESSON}')`,
    ),
    't',
    'the seed lesson is one a lesson_published event names kids for',
  );
  const tag = await manyKids(1001);
  const parents = `select id from auth.users where email like '${tag}-p%'`;
  try {
    const audience = await store.audience({
      id: crypto.randomUUID(),
      kind: 'lesson_published',
      entity_id: SEED_LESSON,
      tries: 1,
    });
    const total = Number(
      await sql(
        `select count(*) from public.notification_audience('lesson_published', '${SEED_LESSON}')`,
      ),
    );
    assert.ok(total > 1000, `the stack has ${total} recipients`);
    assert.equal(audience.length, total, 'every recipient the database names');
    assert.equal(new Set(audience.map((r) => r.user_id)).size, total, 'each once');
    const mine = (
      await sql(`select id from public.profiles where parent_id in (${parents})`)
    ).split('\n');
    assert.equal(mine.length, 1001);
    const read = new Set(audience.map((r) => r.user_id));
    assert.ok(
      mine.every((id) => read.has(id)),
      'all 1,001 kids made here',
    );
  } finally {
    await sql(
      `delete from auth.users where id in (select id from public.profiles where parent_id in (${parents}));
       delete from auth.users where id in (${parents})`,
    );
  }
});
