-- The guardian consent said a child gets the lessons "of their school year". Since 20 December 2026
-- every child can open every published book (docs/adr/0112). It also named teachers, and only
-- parents, children and admins use the app (owner's decision, 26 December 2026). The same words
-- without the two get a new version; `consent_texts` keeps the earlier ones as they were. Kids
-- already added keep their consent. A text an admin published stays.
update public.app_settings
set value = jsonb_build_object(
  'version', '2026-12-26-3',
  'text', replace(replace(value ->> 'text',
    'To give your child the lessons, quizzes and exams of their school year, we keep only:',
    'To give your child lessons, quizzes and exams (every child can open every book), we keep only:'),
    'You, and the teachers of your child''s classes, can see this progress. Nobody else can,',
    'You can see this progress. Nobody else can,')
)
where key = 'consent.guardian' and value ->> 'version' in ('2026-12-26', '2026-12-26-2');
