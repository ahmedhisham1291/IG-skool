-- Review 20 Dec night (S-6, adr 0112): a section is read when it is live, published in a
-- published subject; editors and admins read every section. Abuse: a kid, a parent and a teacher
-- of any year, another family, a weak session and anon read no section of a hidden subject.
begin;
create extension if not exists pgtap with schema extensions;

select plan(12);

select tests.make_world();

-- A hidden Year 9 subject with a published section; an open Year 10 subject with a hidden section
-- and a published one.
insert into public.subjects (id, slug, title, position, published, school_year) values
  ('23700000-0000-4000-8000-000000000001', 'w237-hidden', 'Hidden Y9', 60, false, 9),
  ('23700000-0000-4000-8000-000000000002', 'w237-open', 'Open Y10', 61, true, 10);
insert into public.sections (id, subject_id, title, position, published, book) values
  ('23700000-0000-4000-8000-000000000011', '23700000-0000-4000-8000-000000000001', 'S hidden subj', 0, true, 'Learner 9'),
  ('23700000-0000-4000-8000-000000000012', '23700000-0000-4000-8000-000000000002', 'S hidden', 0, false, null),
  ('23700000-0000-4000-8000-000000000013', '23700000-0000-4000-8000-000000000002', 'S open', 1, true, null);

-- Kids and parents see a section once it holds a complete lesson (docs/adr/0137).
select tests.add_complete_lesson(s.id) from public.sections s
where s.id::text like '23700000-%';
create function pg_temp.titles() returns text[] language sql as $$
  select coalesce(array_agg(title::text order by title), '{}') from public.sections
  where id in ('23700000-0000-4000-8000-000000000011', '23700000-0000-4000-8000-000000000012',
               '23700000-0000-4000-8000-000000000013', '20000000-0000-4000-8000-000000000002')
$$;

select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.titles(), array['S open', 'Test section'], 'a kid reads live sections only, of any year');
select is_empty($$ select 1 from public.sections where id = '23700000-0000-4000-8000-000000000011' $$,
  'not the published section of a hidden subject');
select tests.authenticate_kid(tests.uid('kid3'));
select is(pg_temp.titles(), array['S open', 'Test section'], 'another family''s kid: the same');
select tests.authenticate_as(tests.uid('parent1'));
select is(pg_temp.titles(), array['S open', 'Test section'], 'a parent: live sections only');
select tests.authenticate_as(tests.uid('teacher1'));
select is(pg_temp.titles(), array['S open', 'Test section'], 'a teacher: live sections only');
select tests.authenticate_as(tests.uid('editor'));
select is(pg_temp.titles(), array['S hidden', 'S hidden subj', 'S open', 'Test section'], 'an editor reads every section');
select tests.authenticate_as(tests.uid('admin'));
select is(pg_temp.titles(), array['S hidden', 'S hidden subj', 'S open', 'Test section'], 'an admin reads every section');
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is(pg_temp.titles(), '{}'::text[], 'a weak session reads no section');
select tests.authenticate_anon();
select throws_ok($$ select 1 from public.sections $$, '42501', null, 'anon reads no section');

-- Publishing the subject shows its section; a kid still cannot write one.
select tests.clear_authentication();
update public.subjects set published = true where id = '23700000-0000-4000-8000-000000000001';
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.titles(), array['S hidden subj', 'S open', 'Test section'], 'once its subject is published, the section is read');
select is_empty(
  $$ update public.sections set title = 'Changed' where id = '23700000-0000-4000-8000-000000000013' returning 1 $$,
  'a kid changes no section');
select tests.clear_authentication();
select is((select title from public.sections where id = '23700000-0000-4000-8000-000000000013'), 'S open',
  'the section is unchanged');

select * from finish();
rollback;
