-- W19: the admin-only people, usage and settings functions, the settings checks, the settings
-- audit trigger and the exam defaults read from the settings.
begin;
create extension if not exists pgtap with schema extensions;

select plan(54);

select tests.make_world();

-- admin_people ---------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('admin'));
select is(
  (select count(*)::integer from public.admin_people(p_limit => 100)),
  (select count(*)::integer from public.profiles),
  'admin lists every user'
);
select is(
  (select total_count::integer from public.admin_people(p_limit => 2) limit 1),
  (select count(*)::integer from public.profiles),
  'the total counts every match, not only the page'
);
select results_eq(
  $$ select id from public.admin_people(p_role => 'kid', p_limit => 100) order by id $$,
  $$ select id from public.profiles where role = 'kid' order by id $$,
  'filter by role'
);
select results_eq(
  $$ select id from public.admin_people(p_search => 'T_KID3') $$,
  $$ values (tests.uid('kid3')) $$,
  'search by username, ignoring case'
);
select is_empty(
  $$ select 1 from public.admin_people(p_search => 'test.invalid') where role = 'kid' $$,
  'a kid is never found by their internal address'
);
select is(
  (select email from public.admin_people(p_id => tests.uid('kid1'))),
  null,
  'a kid has no email in the answer'
);
select is(
  (select email from public.admin_people(p_id => tests.uid('teacher1'))),
  replace(tests.uid('teacher1')::text, '-', '') || '@test.invalid',
  'an adult has their email'
);
select is(
  (select parent_name from public.admin_people(p_id => tests.uid('kid1'))),
  (select display_name from public.profiles where id = tests.uid('parent1')),
  'a kid comes with their parent''s name'
);
select is(
  (select kid_count from public.admin_people(p_id => tests.uid('parent1'))),
  2,
  'a parent comes with the number of their kids'
);
select results_eq(
  $$ select id from public.admin_people(p_parent => tests.uid('parent1')) order by id $$,
  $$ values (tests.uid('kid1')), (tests.uid('kid2')) $$,
  'the kids of one parent'
);
select is(
  (select count(*)::integer from public.admin_people(p_limit => 100000)),
  least((select count(*)::integer from public.profiles), 100),
  'a page is at most 100 rows and a big limit is harmless'
);

-- Who cannot list people.
select tests.authenticate_as(tests.uid('editor'));
select throws_ok($$ select * from public.admin_people() $$, '42501', null, 'editor cannot list people');
select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok($$ select * from public.admin_people() $$, '42501', null, 'teacher cannot list people');
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ select * from public.admin_people() $$, '42501', null, 'parent cannot list people');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok($$ select * from public.admin_people() $$, '42501', null, 'kid cannot list people');
select tests.authenticate_as(tests.uid('admin'), 'aal1');
select throws_ok($$ select * from public.admin_people() $$, '42501', null, 'admin with a weak session cannot list people');
select tests.authenticate_anon();
select throws_ok($$ select * from public.admin_people() $$, '42501', null, 'anon cannot call admin_people');

-- admin_set_deactivated ------------------------------------------------------------------------
select tests.clear_authentication();
insert into auth.sessions (id, user_id, created_at, updated_at)
values (gen_random_uuid(), tests.uid('teacher2'), now(), now());

select tests.authenticate_as(tests.uid('editor'));
select throws_ok(
  $$ select public.admin_set_deactivated(tests.uid('teacher2'), true) $$, '42501', null,
  'editor cannot deactivate a user'
);
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(
  $$ select public.admin_set_deactivated(tests.uid('kid1'), true) $$, '42501', null,
  'a parent cannot deactivate even their own kid here'
);
select tests.authenticate_as(tests.uid('admin'), 'aal1');
select throws_ok(
  $$ select public.admin_set_deactivated(tests.uid('teacher2'), true) $$, '42501', null,
  'admin with a weak session cannot deactivate'
);

select tests.authenticate_as(tests.uid('admin'));
select throws_ok(
  $$ select public.admin_set_deactivated(tests.uid('admin'), true, 'a good reason') $$, '22023', null,
  'an admin cannot deactivate themselves'
);
select throws_ok(
  $$ select public.admin_set_deactivated('30000000-0000-4000-8000-00000000dead', true, 'a good reason') $$, 'P0002', null,
  'an unknown user is not found'
);
select isnt(public.admin_set_deactivated(tests.uid('teacher2'), true, 'a good reason'), null, 'admin deactivates a teacher');
select isnt(
  (select deactivated_at from public.admin_people(p_id => tests.uid('teacher2'))), null,
  'the teacher shows as deactivated'
);
select tests.clear_authentication();
select is_empty(
  $$ select 1 from auth.sessions where user_id = tests.uid('teacher2') $$,
  'deactivating signs the user out everywhere'
);
select tests.authenticate_as(tests.uid('teacher2'));
select is_empty($$ select 1 from public.classes $$, 'a deactivated teacher reads nothing');

select tests.authenticate_as(tests.uid('admin'));
select is(public.admin_set_deactivated(tests.uid('teacher2'), false), null, 'admin reactivates the teacher');
select tests.authenticate_as(tests.uid('teacher2'));
select isnt_empty($$ select 1 from public.classes $$, 'a reactivated teacher reads their class again');

select tests.clear_authentication();
select results_eq(
  $$ select action, actor_id, data ->> 'role' from public.audit_log
     where entity = 'profiles' and entity_id = tests.uid('teacher2')::text order by created_at, action $$,
  $$ values ('user.deactivate', tests.uid('admin'), 'teacher'), ('user.reactivate', tests.uid('admin'), 'teacher') $$,
  'both changes are in the audit log with the admin as actor'
);

-- Repeated calls are rate limited: 60 changes an hour. Calls that fail roll back their count,
-- so the two changes above and these 58 make 60.
select tests.authenticate_as(tests.uid('admin'));
select lives_ok(
  $$ select public.admin_set_deactivated(tests.uid('kid3'), (n % 2 = 1), 'a good reason') from generate_series(1, 58) n $$,
  'up to 60 changes an hour are fine'
);
select throws_ok(
  $$ select public.admin_set_deactivated(tests.uid('kid3'), false) $$, 'PT429', null,
  'the 61st change in an hour is refused'
);

-- Usage ----------------------------------------------------------------------------------------
-- The world's exam is a lesson's own exam, which is no grade since W192 (adr 0112, pgTAP 236).
select tests.authenticate_as(tests.uid('admin'));
select results_eq(
  $$ select kids_total, active_30d, lessons_completed, avg_exam_pct from public.admin_usage_summary() $$,
  $$ select (select count(*) from public.profiles where role = 'kid' and deactivated_at is null), 2::bigint, 1::bigint, null::numeric $$,
  'summary: kids, active kids, completed lessons and the average best exam'
);
select results_eq(
  $$ select section_title, lessons_live, kids_started, lessons_completed, avg_exam_pct from public.admin_section_usage()
     where section_id = tests.uid('section') $$,
  $$ values ('Test section'::text, 1::bigint, 2::bigint, 1::bigint, null::numeric) $$,
  'per section: live lessons, kids started, completed lessons and the average best exam'
);
select tests.authenticate_as(tests.uid('editor'));
select throws_ok($$ select * from public.admin_usage_summary() $$, '42501', null, 'editor cannot read usage');
select throws_ok($$ select * from public.admin_section_usage() $$, '42501', null, 'editor cannot read section usage');
select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok($$ select * from public.admin_usage_summary() $$, '42501', null, 'teacher cannot read usage');

-- Settings -------------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select is(
  (select value ->> 'version' from public.app_settings where key = 'consent.guardian'),
  '2026-12-26-4',
  'parents read the guardian consent text and version'
);
select tests.clear_authentication();
select isnt_empty(
  $$ select 1 from public.consent_texts where version = '2026-12-16' and text_sha256 is not null
       and text like '%we keep only%' and text not like '%WhatsApp%' $$,
  'the launch consent text (W173) is published and kept with its hash'
);
select isnt_empty(
  $$ select 1 from public.consent_texts where version = '2026-12-20' and text_sha256 is not null
       and text like 'IG Skoool is run by%' and text like '%we keep only%' $$,
  'the consent with the earlier app name (W196) is kept as it was, with its hash'
);
select isnt_empty(
  $$ select 1 from public.consent_texts where version = '2026-12-26' and text_sha256 is not null
       and text like 'IG-Skool is run by%' and text like '%we keep only%' $$,
  'the consent with the new app name (W222) is published and kept with its hash'
);
select isnt_empty(
  $$ select 1 from public.consent_texts where version = '2026-12-26-3' and text_sha256 is not null
       and text like 'IG-Skool is run by%' and text like '%we keep only%'
       and text like '%every child can open every book%' and text like '%You can see this progress.%'
       and text not like '%of their school year%' and text not like '%teachers%' $$,
  'the consent of the first store release (W236) says every book and names no teachers'
);
select isnt_empty(
  $$ select 1 from public.consent_texts where version = '2026-12-26-4' and text_sha256 is not null
       and text like 'IG-Skool is operated by Ahmed Hisham, an individual based in Giza, Egypt. To give%'
       and text like '%we keep only%' and text not ilike '%coders%' $$,
  'the consent names the person who operates the app and no company (W237)'
);
select tests.authenticate_as(tests.uid('parent1'));
select is_empty(
  $$ select 1 from public.app_settings where key like 'exam.%' $$,
  'parents do not read the exam defaults'
);
select tests.authenticate_as(tests.uid('editor'));
select is_empty(
  $$ update public.app_settings set value = 'false' where key = 'free_period' returning key $$,
  'editor cannot change a setting'
);

select tests.authenticate_as(tests.uid('admin'));
select throws_ok(
  $$ update public.app_settings set value = '"yes"' where key = 'free_period' $$, '23514', null,
  'free_period must be true or false'
);
select throws_ok(
  $$ update public.app_settings set value = '30' where key = 'exam.default_time_limit_s' $$, '23514', null,
  'an exam shorter than a minute is refused'
);
select throws_ok(
  $$ update public.app_settings set value = '11' where key = 'exam.default_max_attempts' $$, '23514', null,
  'more than 10 attempts is refused'
);
select throws_ok(
  $$ update public.app_settings set value = jsonb_set(value, '{text}', '"New words"') where key = 'consent.guardian' $$,
  '23514', null,
  'a changed consent text with the same version is refused'
);
select throws_ok(
  $$ update public.app_settings set value = jsonb_build_object('version', 'v2', 'text', 'Words', 'extra', 1) where key = 'consent.guardian' $$,
  '23514', null,
  'unknown fields in the consent are refused'
);
select lives_ok(
  $$ update public.app_settings set value = jsonb_build_object('version', 'v2', 'text', 'New words'), is_public = false where key = 'consent.guardian' $$,
  'a new consent text with a new version is saved'
);
select is(
  (select is_public from public.app_settings where key = 'consent.guardian'),
  true,
  'the consent text stays public'
);
select lives_ok(
  $$ update public.app_settings set value = '900' where key = 'exam.default_time_limit_s';
     update public.app_settings set value = '3' where key = 'exam.default_max_attempts' $$,
  'admin changes the exam defaults'
);

select tests.clear_authentication();
select results_eq(
  $$ select action, actor_id, data #>> '{new,version}', data #>> '{new,length}', data ? 'text'
     from public.audit_log where entity = 'app_settings' and entity_id = 'consent.guardian'
       and data #>> '{new,version}' not in ('2026-12-13', '2026-12-16', '2026-12-20', '2026-12-26', '2026-12-26-3', '2026-12-26-4') $$,
  $$ values ('settings.update', tests.uid('admin'), 'v2', '9', false) $$,
  'a consent change is audited with its version and length, not its words'
);

-- New exams take the defaults from the settings.
select tests.authenticate_as(tests.uid('editor'));
insert into public.assessments (id, kind, lesson_id, title) values
  ('30000000-0000-4000-8000-000000000120', 'exam', tests.uid('lesson2'), 'Exam with defaults');
select results_eq(
  $$ select time_limit_s, max_attempts from public.assessments where id = '30000000-0000-4000-8000-000000000120' $$,
  $$ values (900, 3) $$,
  'a new exam without limits takes the defaults from the settings'
);

select * from finish();
rollback;
