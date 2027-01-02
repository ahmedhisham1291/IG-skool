-- pgTAP helpers for every test file. This file runs first (files run in name order) and is
-- not wrapped in a transaction, so the `tests` schema stays for the files that follow.
-- It lives only in the local and CI databases, never in a migration.
--
-- Use in a test file (inside begin; ... rollback;):
--   select tests.make_world();                        -- fixture users and content, as postgres
--   select tests.authenticate_as(tests.uid('parent1'));            -- strong adult session
--   select tests.authenticate_as(tests.uid('parent1'), 'aal1');    -- weak adult session (first step)
-- 'aal2' records the session in verified_sessions, as two-step-verify does (W28), and for a parent
-- as the parent's one session, as parent-session does (docs/adr/0132); the token's
-- aal claim is always aal1, because strong_session() no longer reads it.
--   select tests.authenticate_kid(tests.uid('kid1'));              -- registered kid session
--   select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid()); -- unregistered
--   select tests.authenticate_as(tests.uid('parent1'), 'aal2', null, false); -- signed-out token
--   select tests.sign_out();                         -- ends the current session
--   select tests.authenticate_anon();
--   select tests.clear_authentication();             -- back to postgres

create extension if not exists pgtap with schema extensions;

select plan(1);

create schema if not exists tests;
grant usage on schema tests to anon, authenticated;

-- Makes the auth session live (a row in auth.sessions), as Supabase Auth does at sign-in.
-- strong_session() refuses a session without one (W20). Security definer: it may run while the
-- role is already `authenticated`.
create or replace function tests.ensure_session(p_user uuid, p_session uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into auth.sessions (id, user_id, created_at, updated_at)
  select p_session, p_user, now(), now()
  where exists (select 1 from auth.users u where u.id = p_user)
  on conflict (id) do nothing
$$;

-- Records a session as having passed the second step, as the functions do (W28).
create or replace function tests.ensure_verified(p_user uuid, p_session uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.verified_sessions (session_id, user_id, method)
  select p_session, p_user, 'totp'
  where exists (select 1 from public.profiles p where p.id = p_user)
  on conflict (session_id) do nothing;
  -- A parent has one session in total (docs/adr/0132): this one.
  insert into public.parent_sessions as ps (parent_id, device_id, session_id, platform)
  select p_user, 'test-device', p_session, 'app'
  where exists (select 1 from public.profiles p where p.id = p_user and p.role = 'parent')
  on conflict (parent_id) do update set session_id = excluded.session_id
$$;

-- Signs the current session out: its auth.sessions row goes, as at sign-out; the token stays.
create or replace function tests.sign_out()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.sessions s
  where s.id = (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'session_id')::uuid
$$;

-- Sets the user and session_id claims of the request and switches to `authenticated`.
-- The session is live unless p_live is false; p_aal 'aal2' makes it a verified session.
create or replace function tests.authenticate_as(
  p_user uuid, p_aal text default 'aal2', p_session_id uuid default null, p_live boolean default true
)
returns void
language plpgsql
as $$
declare
  v_session uuid := coalesce(p_session_id, gen_random_uuid());
begin
  if p_live then
    perform tests.ensure_session(p_user, v_session);
  end if;
  if p_aal = 'aal2' then
    perform tests.ensure_verified(p_user, v_session);
  end if;
  perform set_config('request.jwt.claims', jsonb_build_object(
    'sub', p_user, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_session
  )::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;

create or replace function tests.authenticate_anon()
returns void
language plpgsql
as $$
begin
  perform set_config('request.jwt.claims', '{"role": "anon"}', true);
  perform set_config('role', 'anon', true);
end;
$$;

create or replace function tests.clear_authentication()
returns void
language plpgsql
as $$
begin
  perform set_config('role', 'none', true);
  perform set_config('request.jwt.claims', '', true);
end;
$$;

-- Registers a session for the kid in kid_sessions and signs in with it.
create or replace function tests.authenticate_kid(p_kid uuid)
returns uuid
language plpgsql
as $$
declare
  v_session uuid := gen_random_uuid();
begin
  perform tests.clear_authentication();
  insert into public.kid_sessions (kid_id, device_id, session_id)
  values (p_kid, 'test-device', v_session)
  on conflict (kid_id) do update set session_id = excluded.session_id, device_id = excluded.device_id;
  perform tests.authenticate_as(p_kid, 'aal1', v_session);
  return v_session;
end;
$$;

-- Creates an auth user; the on_auth_user_created trigger makes the profile from app_metadata.
create or replace function tests.create_user(
  p_id uuid, p_role public.app_role, p_username text default null, p_parent uuid default null
)
returns uuid
language sql
as $$
  insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, email_confirmed_at, created_at, updated_at)
  values (
    '00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated',
    coalesce(p_username, replace(p_id::text, '-', '')) || '@test.invalid',
    jsonb_strip_nulls(jsonb_build_object('role', p_role, 'username', p_username, 'parent_id', p_parent,
      'display_name', initcap(coalesce(p_username, p_role::text)))),
    '{}'::jsonb, now(), now(), now()
  )
  returning id
$$;

-- Fixed ids of the fixture world.
create or replace function tests.uid(p_name text)
returns uuid
language sql
immutable
as $$
  select case p_name
    when 'admin' then '10000000-0000-4000-8000-000000000001'
    when 'editor' then '10000000-0000-4000-8000-000000000002'
    when 'teacher1' then '10000000-0000-4000-8000-000000000003'
    when 'teacher2' then '10000000-0000-4000-8000-000000000004'
    when 'parent1' then '10000000-0000-4000-8000-000000000005'
    when 'parent2' then '10000000-0000-4000-8000-000000000006'
    when 'kid1' then '10000000-0000-4000-8000-000000000007'
    when 'kid2' then '10000000-0000-4000-8000-000000000008'
    when 'kid3' then '10000000-0000-4000-8000-000000000009'
    when 'subject' then '20000000-0000-4000-8000-000000000001'
    when 'section' then '20000000-0000-4000-8000-000000000002'
    when 'lesson1' then '20000000-0000-4000-8000-000000000003'
    when 'lesson2' then '20000000-0000-4000-8000-000000000004'
    when 'quiz1' then '20000000-0000-4000-8000-000000000005'
    when 'exam1' then '20000000-0000-4000-8000-000000000006'
    when 'question1' then '20000000-0000-4000-8000-000000000007'
    when 'class1' then '20000000-0000-4000-8000-000000000008'
    when 'class2' then '20000000-0000-4000-8000-000000000009'
    when 'attempt1' then '20000000-0000-4000-8000-000000000010'
    when 'attempt3' then '20000000-0000-4000-8000-000000000011'
    when 'att_lesson' then '20000000-0000-4000-8000-000000000012'
    when 'att_class1' then '20000000-0000-4000-8000-000000000013'
    when 'att_kid3' then '20000000-0000-4000-8000-000000000014'
    when 'att_draft' then '20000000-0000-4000-8000-000000000015'
    when 'question2' then '20000000-0000-4000-8000-000000000016'
  end::uuid
$$;

-- Two families (parent1 with kid1 and kid2, parent2 with kid3), two teachers
-- (teacher1 teaches kid1 in class1, teacher2 teaches kid3 in class2), an editor, an admin,
-- a published lesson1 with a quiz and an exam, a draft lesson2, attempts, progress,
-- notifications and attachments of every scope.
create or replace function tests.make_world()
returns void
language plpgsql
as $$
begin
  perform tests.clear_authentication();
  perform tests.create_user(tests.uid('admin'), 'admin');
  perform tests.create_user(tests.uid('editor'), 'editor');
  perform tests.create_user(tests.uid('teacher1'), 'teacher');
  perform tests.create_user(tests.uid('teacher2'), 'teacher');
  perform tests.create_user(tests.uid('parent1'), 'parent');
  perform tests.create_user(tests.uid('parent2'), 'parent');
  perform tests.create_user(tests.uid('kid1'), 'kid', 't_kid1', tests.uid('parent1'));
  perform tests.create_user(tests.uid('kid2'), 'kid', 't_kid2', tests.uid('parent1'));
  perform tests.create_user(tests.uid('kid3'), 'kid', 't_kid3', tests.uid('parent2'));

  insert into public.consents (parent_id, kid_id, text_version) values
    (tests.uid('parent1'), tests.uid('kid1'), '2026-12-08'),
    (tests.uid('parent2'), tests.uid('kid3'), '2026-12-08');

  insert into public.subjects (id, slug, title, published) values (tests.uid('subject'), 'test-subject', 'Test subject', true);
  insert into public.sections (id, subject_id, title, published) values (tests.uid('section'), tests.uid('subject'), 'Test section', true);
  -- lesson1 is complete (video, notes, quiz, lab), so kids and parents see it (docs/adr/0137).
  insert into public.lessons (id, section_id, title, status, notes_md, lab_slug) values
    (tests.uid('lesson1'), tests.uid('section'), 'Live lesson', 'published', 'Notes', 'y7-test-lab'),
    (tests.uid('lesson2'), tests.uid('section'), 'Draft lesson', 'draft', 'Notes', 'y7-test-lab');
  insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status) values
    (tests.uid('lesson1'), 'play1', 600, 'ready'),
    (tests.uid('lesson2'), 'play2', 300, 'ready');

  -- A question is in quizzes or in exams, never both (W20): question2 is the quiz's.
  insert into public.questions (id, type, stem_md, marks) values
    (tests.uid('question1'), 'numeric', 'What is $2+2$?', 10),
    (tests.uid('question2'), 'numeric', 'What is $3+3$?', 10);
  insert into public.question_keys (question_id, answer_key, solution_md) values
    (tests.uid('question1'), '{"value": 4}', '$4$'),
    (tests.uid('question2'), '{"value": 6}', '$6$');
  insert into public.assessments (id, kind, lesson_id, title, published) values
    (tests.uid('quiz1'), 'quiz', tests.uid('lesson1'), 'Quiz', true),
    (tests.uid('exam1'), 'exam', tests.uid('lesson1'), 'Exam', true);
  insert into public.assessment_questions (assessment_id, question_id, position, marks) values
    (tests.uid('quiz1'), tests.uid('question2'), 1, 10),
    (tests.uid('exam1'), tests.uid('question1'), 1, 10);

  insert into public.classes (id, subject_id, name, teacher_id) values
    (tests.uid('class1'), tests.uid('subject'), 'Class 1', tests.uid('teacher1')),
    (tests.uid('class2'), tests.uid('subject'), 'Class 2', tests.uid('teacher2'));
  insert into public.class_members (class_id, kid_id) values
    (tests.uid('class1'), tests.uid('kid1')),
    (tests.uid('class2'), tests.uid('kid3'));

  insert into public.attempts (id, assessment_id, kid_id, status, submitted_at, score, max_score) values
    (tests.uid('attempt1'), tests.uid('exam1'), tests.uid('kid1'), 'submitted', now(), 8, 10),
    (tests.uid('attempt3'), tests.uid('exam1'), tests.uid('kid3'), 'submitted', now(), 5, 10);
  insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded) values
    (tests.uid('attempt1'), tests.uid('question1'), '"4"', true, 8),
    (tests.uid('attempt3'), tests.uid('question1'), '"5"', false, 5);
  insert into public.lesson_progress (kid_id, lesson_id, watched_s, watched_pct, completed_at) values
    (tests.uid('kid1'), tests.uid('lesson1'), 590, 98, now()),
    (tests.uid('kid3'), tests.uid('lesson1'), 300, 50, null);

  insert into public.notifications (user_id, kind, title) values
    (tests.uid('parent1'), 'kid_signed_in', 'For parent1'),
    (tests.uid('kid1'), 'kid_signed_in', 'For kid1'),
    (tests.uid('kid3'), 'test', 'For kid3');
  insert into public.push_tokens (user_id, token, platform) values
    (tests.uid('parent1'), 'token-parent1', 'ios'),
    (tests.uid('parent2'), 'token-parent2', 'android');
  insert into public.notification_prefs (user_id) values (tests.uid('parent1')), (tests.uid('parent2'));

  insert into public.attachments (id, lesson_id, class_id, kid_id, created_by, kind, url) values
    (tests.uid('att_lesson'), tests.uid('lesson1'), null, null, tests.uid('editor'), 'link', 'https://example.com/all'),
    (tests.uid('att_class1'), tests.uid('lesson1'), tests.uid('class1'), null, tests.uid('teacher1'), 'link', 'https://example.com/c1'),
    (tests.uid('att_kid3'), tests.uid('lesson1'), null, tests.uid('kid3'), tests.uid('teacher2'), 'link', 'https://example.com/k3'),
    (tests.uid('att_draft'), tests.uid('lesson2'), null, null, tests.uid('editor'), 'link', 'https://example.com/draft');

  insert into public.app_settings (key, value, is_public) values ('test.private', '1', false), ('test.public', '1', true);
  insert into public.audit_log (actor_id, action, entity) values (tests.uid('admin'), 'test', 'test');
end;
$$;

-- Gives lessons the parts they still miss, so that kids and parents see them once published
-- (docs/adr/0137): a ready video, notes, a lab and a published quiz of one question.
create or replace function tests.complete_lessons(p_lessons uuid[])
returns void
language plpgsql
as $$
declare
  v_lesson uuid;
  v_quiz uuid;
  v_question uuid;
  v_missing text[];
begin
  foreach v_lesson in array p_lessons loop
    v_missing := public.lesson_missing_parts(v_lesson);
    update public.lessons set
      notes_md = case when 'notes' = any (v_missing) then 'Notes' else notes_md end,
      lab_slug = coalesce(lab_slug, 'y7-test-lab')
    where id = v_lesson and v_missing && array['notes', 'lab'];
    -- A lesson opens without a video (docs/adr/0202); these have one all the same.
    if not exists (select 1 from public.lesson_videos v
      where v.lesson_id = v_lesson and v.status = 'ready' and v.duration_s > 0) then
      insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status)
      values (v_lesson, 'play-' || v_lesson, 300, 'ready')
      on conflict (lesson_id) do update set status = 'ready', duration_s = 300;
    end if;
    if 'quiz' = any (v_missing) then
      insert into public.assessments (kind, lesson_id, title, published)
      values ('quiz', v_lesson, 'Quiz', true)
      on conflict (lesson_id, kind) where lesson_id is not null do update set published = true
      returning id into v_quiz;
      insert into public.questions (type, stem_md, marks) values ('numeric', 'Complete', 1)
      returning id into v_question;
      insert into public.question_keys (question_id, answer_key, solution_md)
      values (v_question, '{"value": 1}', '$1$');
      insert into public.assessment_questions (assessment_id, question_id, position, marks)
      values (v_quiz, v_question, 1, 1);
    end if;
  end loop;
end;
$$;

-- A new published lesson with every part in a section, so that kids and parents see the section.
create or replace function tests.add_complete_lesson(p_section uuid)
returns uuid
language plpgsql
as $$
declare
  v_lesson uuid;
begin
  insert into public.lessons (section_id, title, status, position)
  values (p_section, 'Complete lesson', 'published', 90) returning id into v_lesson;
  perform tests.complete_lessons(array[v_lesson]);
  return v_lesson;
end;
$$;

-- Shows kids and parents every published lesson, as before docs/adr/0137: for the tests of rules
-- about lessons with parts missing, which still hold while the switch is off.
create or replace function tests.show_unfinished_lessons()
returns void
language sql
as $$
  insert into public.app_settings (key, value, is_public)
  values ('feature.complete_lessons_only', 'false', true)
  on conflict (key) do update set value = excluded.value
$$;

grant execute on all functions in schema tests to anon, authenticated;

select ok(true, 'test helpers are installed');

select * from finish();
