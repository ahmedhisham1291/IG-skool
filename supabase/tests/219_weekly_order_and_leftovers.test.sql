-- Review 19 Dec night (docs/adr/0109), leftovers of 16 December. The weekly report reaches first
-- the families whose last report is the oldest, so a Sunday that cannot email everyone does not
-- leave out the same families every week (B-15); the unused session_is_active() is gone (G-13);
-- deleting a profile finds its questions through an index (P-12).
begin;
create extension if not exists pgtap with schema extensions;

select plan(8);

select tests.make_world();

-- Weekly report order -----------------------------------------------------------------------------
-- Every other parent is done for the week, so only parent1 and parent2 compete for the batch.
delete from public.weekly_reports where parent_id in (tests.uid('parent1'), tests.uid('parent2'));
insert into public.weekly_reports (parent_id, week_ending)
select p.id, '2026-12-13' from public.profiles p
where p.role = 'parent' and p.id not in (tests.uid('parent1'), tests.uid('parent2'))
on conflict do nothing;
insert into public.weekly_reports (parent_id, week_ending) values (tests.uid('parent1'), '2026-12-06');

select results_eq(
  $$ select parent_id from public.weekly_report_candidates('2026-12-13', 1) $$,
  $$ values (tests.uid('parent2')) $$,
  'a family never reported comes before one reported last week, whatever the ids'
);
select results_eq(
  $$ select parent_id from public.weekly_report_candidates('2026-12-13', 100) $$,
  $$ values (tests.uid('parent2')), (tests.uid('parent1')) $$,
  'the whole list is ordered by the last report, never reported first'
);

insert into public.weekly_reports (parent_id, week_ending) values
  (tests.uid('parent1'), '2026-11-22'), (tests.uid('parent2'), '2026-11-29');
select results_eq(
  $$ select parent_id from public.weekly_report_candidates('2026-12-13', 1) $$,
  $$ values (tests.uid('parent2')) $$,
  'the family whose latest report is the oldest comes first'
);

delete from public.weekly_reports where parent_id in (tests.uid('parent1'), tests.uid('parent2'));
select results_eq(
  $$ select parent_id from public.weekly_report_candidates('2026-12-13', 100) $$,
  $$ values (tests.uid('parent1')), (tests.uid('parent2')) $$,
  'families never reported are ordered by id'
);

insert into public.weekly_reports (parent_id, week_ending) values (tests.uid('parent2'), '2026-12-13');
select results_eq(
  $$ select parent_id from public.weekly_report_candidates('2026-12-13', 100) $$,
  $$ values (tests.uid('parent1')) $$,
  'a family already reported this week is still left out'
);
insert into public.notification_prefs (user_id, weekly_email) values (tests.uid('parent1'), false)
on conflict (user_id) do update set weekly_email = false;
select is_empty(
  $$ select 1 from public.weekly_report_candidates('2026-12-13', 100) $$,
  'a family with the weekly email off is still left out'
);

-- Leftovers ----------------------------------------------------------------------------------------
-- The functions' guard checks a session with session_strength() (150_own_second_step covers it).
select hasnt_function('public', 'session_is_active', array['uuid', 'uuid'],
  'the unused session_is_active() is gone');
select has_index('public', 'questions', 'questions_created_by_idx', array['created_by'],
  'questions.created_by has an index for deleted profiles');

select * from finish();
rollback;
