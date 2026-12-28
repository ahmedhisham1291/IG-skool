-- 14-B1: a deleted child leaves no inbox row that names it, whoever owns the row and however the
-- child is deleted; every other row stays.
begin;
create extension if not exists pgtap with schema extensions;

select plan(18);

select tests.make_world();
delete from public.notifications;

create function pg_temp.note(p_user text, p_title text, p_kid text default null) returns void language sql as $$
  insert into public.notifications (user_id, kind, title, data) values (tests.uid(p_user), 'exam_result', p_title,
    jsonb_strip_nulls(jsonb_build_object('attempt_id', gen_random_uuid(), 'kid_id', tests.uid(p_kid)))) $$;
create function pg_temp.left_over() returns text[] language sql as $$
  select coalesce(array_agg(title order by title collate "C"), '{}') from public.notifications $$;
create function pg_temp.fill() returns void language sql as $$
  delete from public.notifications;
  select pg_temp.note('parent1', 'p1 of kid1', 'kid1'), pg_temp.note('parent1', 'p1 of kid2', 'kid2'), pg_temp.note('parent1', 'p1 own'),
    pg_temp.note('kid1', 'k1 own'), pg_temp.note('kid2', 'k2 own'), pg_temp.note('parent2', 'p2 of kid3', 'kid3'), pg_temp.note('parent2', 'p2 own'),
    pg_temp.note('admin', 'admin of kid1', 'kid1') $$;

select is((select array_agg(p.parent_id order by p.id) from public.profiles p where p.id in (tests.uid('kid1'), tests.uid('kid2'))),
  array[tests.uid('parent1'), tests.uid('parent1')], 'kid1 and kid2 are siblings');
select isnt((select parent_id from public.profiles where id = tests.uid('kid3')), tests.uid('parent1'), 'kid3 is of another family');

-- One child ------------------------------------------------------------------------------------------
select pg_temp.fill();
select is((select kid_id from public.notifications where title = 'p1 of kid1'), tests.uid('kid1'), 'a row knows the child it names');
select is((select kid_id from public.notifications where title = 'p1 own'), null, 'and that it names none');
savepoint one;
delete from auth.users where id = tests.uid('kid1');
select is(pg_temp.left_over(), array['k2 own', 'p1 of kid2', 'p1 own', 'p2 of kid3', 'p2 own'],
  'a deleted child: the rows that name it are gone from every inbox, all others stay');
rollback to one;
delete from public.profiles where id = tests.uid('kid1');
select is(pg_temp.left_over(), array['k2 own', 'p1 of kid2', 'p1 own', 'p2 of kid3', 'p2 own'], 'the same when only the profile is deleted');
select throws_ok($$ select pg_temp.note('parent1', 'late', 'kid1') $$, '23503', null, 'a row written after the deletion is refused');
rollback to one;

-- The parent still reads the rows that stay, and cannot unname the child in one.
select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*) from public.my_notifications()), 3::bigint, 'the inbox reads as before');
select throws_ok($$ update public.notifications set data = '{}' $$, '42501', null, 'a client writes nothing but read_at');
select lives_ok($$ update public.notifications set read_at = now() where title = 'p1 own' $$, 'and that it still may');
select tests.clear_authentication();

-- The whole family, as delete-family does it: the children, then the parent --------------------------
delete from auth.users where id in (tests.uid('kid1'), tests.uid('kid2'));
delete from auth.users where id = tests.uid('parent1');
select is(pg_temp.left_over(), array['p2 of kid3', 'p2 own'], 'a deleted family: only the other family''s rows stay');
rollback to one;

-- The rows from before: the clean-up of the migration, over a table as it was ------------------------
alter table public.notifications drop constraint notifications_kid_id_fkey;
delete from auth.users where id = tests.uid('kid1');
select ok('p1 of kid1' = any (pg_temp.left_over()), 'without the foreign key the row outlives the child');
delete from public.notifications n
where n.data ->> 'kid_id' is not null
  and not exists (select 1 from public.profiles p where p.id::text = n.data ->> 'kid_id');
select is(pg_temp.left_over(), array['k2 own', 'p1 of kid2', 'p1 own', 'p2 of kid3', 'p2 own'], 'the clean-up removes the rows of a child who is gone, and no other');
select lives_ok($$ alter table public.notifications add constraint notifications_kid_id_fkey
  foreign key (kid_id) references public.profiles (id) on delete cascade $$, 'after which the foreign key holds');

-- What it costs: the rows of the one child, by an index ----------------------------------------------
select has_index('public', 'notifications', 'notifications_kid_idx', array['kid_id'], 'the rows of a child are found by an index');
set local enable_seqscan = off;
create function pg_temp.plan_of(p_sql text) returns text language plpgsql as $$
declare v json; begin execute 'explain (format json) ' || p_sql into v; return v::text; end $$;
select matches(pg_temp.plan_of(format('delete from only public.notifications where %L::uuid = kid_id', tests.uid('kid3'))), 'notifications_kid_idx',
  'which the delete of the foreign key can use');
reset enable_seqscan;

select ok((select confdeltype = 'c' and convalidated from pg_constraint where conname = 'notifications_kid_id_fkey'), 'the foreign key cascades and is validated');
select is((select attgenerated from pg_attribute where attrelid = 'public.notifications'::regclass and attname = 'kid_id'), 's', 'the column is read from data, so it cannot be forgotten');

select * from finish();
rollback;
