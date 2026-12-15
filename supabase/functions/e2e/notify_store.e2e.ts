// send-notification's own queries against the real database (adr 0089): handing an unreached
// event back and closing an abandoned one. The unit tests run them on a fake store only.
import assert from 'node:assert/strict';
import { MAX_EVENT_CLAIMS } from '../_shared/notify_ports.ts';
import { SupabaseNotifyStore } from '../_shared/supabase_notify.ts';
import { ABANDONED_AFTER_MS, ABANDONED_ERROR } from '../send-notification/logic.ts';
import { admin, sql } from './helpers.ts';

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
