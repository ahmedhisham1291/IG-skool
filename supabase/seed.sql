-- Local seed data only: never run against production.
-- One demo user per role (password for the adults: demo-demo-demo), and invented content:
-- subject Mathematics, one section, three lessons, a quiz and an exam on the first lesson.
--
--   admin    admin@example.com                  00000000-0000-4000-8000-000000000001
--   editor   editor@example.com                 00000000-0000-4000-8000-000000000002
--   teacher  teacher@example.com                00000000-0000-4000-8000-000000000003
--   parent   parent@example.com                 00000000-0000-4000-8000-000000000004
--   kid      username demo_kid (first name Sam) 00000000-0000-4000-8000-000000000005
--
-- Adults have no second step enrolled yet, so their sessions stay aal1 until they enrol.
-- The kid has no password (the auth user guard drops it): sign in with a code from the demo
-- parent's app (device-code, then kid-sign-in).

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
)
select
  '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
  extensions.crypt('demo-demo-demo', extensions.gen_salt('bf')), now(),
  jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email')) || u.app_meta,
  '{}'::jsonb, now(), now(), '', '', '', ''
from (values
  ('00000000-0000-4000-8000-000000000001'::uuid, 'admin@example.com',
    '{"role": "admin", "display_name": "Demo Admin"}'::jsonb),
  ('00000000-0000-4000-8000-000000000002'::uuid, 'editor@example.com',
    '{"role": "editor", "display_name": "Demo Editor"}'::jsonb),
  ('00000000-0000-4000-8000-000000000003'::uuid, 'teacher@example.com',
    '{"role": "teacher", "display_name": "Demo Teacher"}'::jsonb),
  ('00000000-0000-4000-8000-000000000004'::uuid, 'parent@example.com',
    '{"role": "parent", "display_name": "Demo Parent"}'::jsonb),
  ('00000000-0000-4000-8000-000000000005'::uuid, 'kid-00000000000040008000000000000005@kids.igskool.invalid',
    '{"role": "kid", "display_name": "Sam", "username": "demo_kid", "parent_id": "00000000-0000-4000-8000-000000000004"}'::jsonb)
) as u (id, email, app_meta)
order by u.id;

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select u.id::text, u.id, jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users u
where u.id between '00000000-0000-4000-8000-000000000001' and '00000000-0000-4000-8000-000000000005';

insert into public.consents (parent_id, kid_id, text_version)
values ('00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000005', '2026-12-08');

-- Content ---------------------------------------------------------------------

-- The demo lessons are Year 7, the demo kid's year (adr 0030).
insert into public.subjects (id, slug, title, position, published, school_year)
values ('00000000-0000-4000-8100-000000000001', 'mathematics', 'Mathematics', 1, true, 7);

-- The demo unit names its book like every unit of the content: the apps show books only, so a
-- unit without one would be left out of the kid's and the parent's outline (docs/adr/0118).
insert into public.sections (id, subject_id, title, position, published, book)
values ('00000000-0000-4000-8200-000000000001', '00000000-0000-4000-8100-000000000001', 'Number', 1, true, 'Learner 7');

-- The two published lessons are complete, so kids and parents see them (docs/adr/0137). Their videos
-- are rows only: no asset stands behind them.
insert into public.lessons (id, section_id, title, summary, notes_md, position, status, lab_slug) values
  ('00000000-0000-4000-8300-000000000001', '00000000-0000-4000-8200-000000000001',
    'Fractions, decimals and percentages', 'Move between the three forms of a number.',
    E'# Fractions, decimals and percentages\n\nTo turn $\\frac{3}{4}$ into a decimal, divide: $3 \\div 4 = 0.75$.\n\nTo turn a decimal into a percentage, multiply by 100: $0.75 \\times 100 = 75\\%$.',
    1, 'published', 'y8-7-1-fractions-and-recurring-decimals'),
  ('00000000-0000-4000-8300-000000000002', '00000000-0000-4000-8200-000000000001',
    'Powers and roots', 'Index laws, square roots and cube roots.',
    E'# Powers and roots\n\n$a^m \\times a^n = a^{m+n}$ and $\\sqrt{49} = 7$.',
    2, 'published', 'y8-1-3-square-cube-roots'),
  ('00000000-0000-4000-8300-000000000003', '00000000-0000-4000-8200-000000000001',
    'Standard form', 'Write very large and very small numbers.',
    E'# Standard form\n\n$45\\,000 = 4.5 \\times 10^4$.',
    3, 'draft', null);

insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status) values
  ('00000000-0000-4000-8300-000000000001', 'demo video one', 300, 'ready'),
  ('00000000-0000-4000-8300-000000000002', 'demo video two', 300, 'ready');

-- Questions and keys. Key shapes are defined by the marking engine in packages/shared/src/marking.
insert into public.questions (id, type, stem_md, options, marks, calculator, tags) values
  ('00000000-0000-4000-8400-000000000001', 'mcq', 'Which is equal to $\frac{3}{4}$?',
    '[{"id": "a", "text_md": "$0.34$"}, {"id": "b", "text_md": "$0.75$"}, {"id": "c", "text_md": "$7.5$"}, {"id": "d", "text_md": "$34\\%$"}]',
    1, false, '{fractions,decimals}'),
  ('00000000-0000-4000-8400-000000000002', 'numeric', 'Write $\frac{2}{5}$ as a decimal.',
    null, 1, false, '{fractions,decimals}'),
  ('00000000-0000-4000-8400-000000000003', 'exact', 'A circle has radius $5$ cm. Give its area in terms of $\pi$.',
    null, 2, false, '{circles,exact}'),
  ('00000000-0000-4000-8400-000000000004', 'numeric', 'Find $35\%$ of $240$.',
    null, 2, true, '{percentages}'),
  ('00000000-0000-4000-8400-000000000005', 'numeric', 'Work out $\sqrt{49}$.',
    null, 1, false, '{roots}');

insert into public.question_keys (question_id, answer_key, solution_md) values
  ('00000000-0000-4000-8400-000000000001', '{"correct": "b"}', '$3 \div 4 = 0.75$.'),
  ('00000000-0000-4000-8400-000000000002', '{"value": 0.4}', '$2 \div 5 = 0.4$.'),
  ('00000000-0000-4000-8400-000000000003', '{"accepted": ["25pi"], "units": ["cm^2"]}', 'Area $= \pi r^2 = \pi \times 5^2 = 25\pi$ cm$^2$.'),
  ('00000000-0000-4000-8400-000000000004', '{"value": 84}', '$0.35 \times 240 = 84$.'),
  ('00000000-0000-4000-8400-000000000005', '{"value": 7}', '$7 \times 7 = 49$.');

insert into public.assessments (id, kind, lesson_id, title, published) values
  ('00000000-0000-4000-8500-000000000001', 'quiz', '00000000-0000-4000-8300-000000000001', 'Fractions quiz', true),
  ('00000000-0000-4000-8500-000000000002', 'exam', '00000000-0000-4000-8300-000000000001', 'Fractions exam', true),
  ('00000000-0000-4000-8500-000000000003', 'quiz', '00000000-0000-4000-8300-000000000002', 'Powers and roots quiz', true);

insert into public.assessment_questions (assessment_id, question_id, position, marks) values
  ('00000000-0000-4000-8500-000000000001', '00000000-0000-4000-8400-000000000001', 1, 1),
  ('00000000-0000-4000-8500-000000000002', '00000000-0000-4000-8400-000000000002', 1, 1),
  ('00000000-0000-4000-8500-000000000002', '00000000-0000-4000-8400-000000000003', 2, 2),
  ('00000000-0000-4000-8500-000000000002', '00000000-0000-4000-8400-000000000004', 3, 2),
  ('00000000-0000-4000-8500-000000000003', '00000000-0000-4000-8400-000000000005', 1, 1);

-- A class with the demo teacher and the demo kid. Nobody sees them: feature.teachers is off
-- (migration 20261226200000, docs/adr/0124).
insert into public.classes (id, subject_id, name, teacher_id)
values ('00000000-0000-4000-8600-000000000001', '00000000-0000-4000-8100-000000000001', 'Year 7 Maths',
  '00000000-0000-4000-8000-000000000003');
insert into public.class_members (class_id, kid_id)
values ('00000000-0000-4000-8600-000000000001', '00000000-0000-4000-8000-000000000005');
