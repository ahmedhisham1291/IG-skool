-- storage-cleanup (adr 0094): a file whose removal failed stays queued and is listed after every
-- file that has not failed, the oldest failure first, so one file Storage always refuses cannot
-- stop the removal of the others.
begin;
create extension if not exists pgtap with schema extensions;

select plan(13);

insert into storage.objects (bucket_id, name, created_at) values
  ('attachments', 'retry-test/a.pdf', now() - interval '4 days'),
  ('attachments', 'retry-test/b.pdf', now() - interval '3 days'),
  ('attachments', 'retry-test/c.pdf', now() - interval '2 days');

create function pg_temp.listed()
returns setof text
language sql
as $$ select path from public.storage_cleanup_batch(100) where path like 'retry-test/%' $$;

select results_eq(
  $$ select * from pg_temp.listed() $$,
  array['retry-test/a.pdf', 'retry-test/b.pdf', 'retry-test/c.pdf'],
  'unused files are listed oldest first'
);

select is(public.storage_cleanup_failed(array['attachments'], array['retry-test/a.pdf']), 1,
  'storage_cleanup_failed() records the refused file');
select isnt((select failed_at from public.storage_deletions where path = 'retry-test/a.pdf'), null,
  'the refused file is queued with the time of its failure');
-- A refusal rests for 6 hours (216); these cases age each one past that, keeping their order.
update public.storage_deletions set failed_at = failed_at - interval '7 hours' where path = 'retry-test/a.pdf';
select results_eq(
  $$ select * from pg_temp.listed() $$,
  array['retry-test/b.pdf', 'retry-test/c.pdf', 'retry-test/a.pdf'],
  'a refused file is still listed, after every file that has not failed'
);

select public.storage_cleanup_failed(array['attachments'], array['retry-test/b.pdf']);
update public.storage_deletions set failed_at = failed_at - interval '7 hours' where path = 'retry-test/b.pdf';
select results_eq(
  $$ select * from pg_temp.listed() $$,
  array['retry-test/c.pdf', 'retry-test/a.pdf', 'retry-test/b.pdf'],
  'refused files take turns: the oldest failure first'
);

select public.storage_cleanup_failed(array['attachments'], array['retry-test/a.pdf']);
update public.storage_deletions set failed_at = failed_at - interval '7 hours' where path = 'retry-test/a.pdf';
select results_eq(
  $$ select * from pg_temp.listed() $$,
  array['retry-test/c.pdf', 'retry-test/b.pdf', 'retry-test/a.pdf'],
  'a file refused again goes to the back once more'
);

-- Storage refuses direct deletes unless this is set (it stands in for the Storage API here).
set local storage.allow_delete_query = 'true';
delete from storage.objects where name in ('retry-test/a.pdf', 'retry-test/b.pdf');
select is(public.storage_cleanup_done(array['attachments'], array['retry-test/a.pdf']), 1,
  'storage_cleanup_done() clears the row of a file removed at last');
select results_eq($$ select * from pg_temp.listed() $$, array['retry-test/c.pdf'], 'what is left is listed');
select is_empty(
  $$ select 1 from public.storage_deletions where path = 'retry-test/b.pdf' $$,
  'the row of a refused file that is gone meanwhile is dropped'
);

select lives_ok(
  $$ select public.storage_cleanup_failed(array['captions', 'attachments'], array[repeat('x', 500), 'retry-test/c.pdf']) $$,
  'a name longer than a queue row may hold does not make storage_cleanup_failed() fail'
);
select is(
  (select count(*)::integer from public.storage_deletions where path in (repeat('x', 500), 'retry-test/c.pdf')),
  1, 'the long name is skipped and the other file is recorded'
);

select ok(not has_function_privilege('authenticated', 'public.storage_cleanup_failed(text[], text[])', 'execute')
  and not has_function_privilege('anon', 'public.storage_cleanup_failed(text[], text[])', 'execute'),
  'users cannot call storage_cleanup_failed()');
select ok(has_function_privilege('service_role', 'public.storage_cleanup_failed(text[], text[])', 'execute'),
  'storage-cleanup can');

select * from finish();
rollback;
