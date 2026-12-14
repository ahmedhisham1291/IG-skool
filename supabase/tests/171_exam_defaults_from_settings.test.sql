-- W37: the admin's exam defaults are the one source. The panel's builder and lesson packs send
-- no limits when they are left empty, and the database fills them from app_settings.
begin;
create extension if not exists pgtap with schema extensions;

select plan(4);

select tests.make_world();
create temporary table saved (name text primary key, id uuid) on commit drop;
grant all on saved to authenticated;

select tests.authenticate_as(tests.uid('admin'));
update public.app_settings set value = '900' where key = 'exam.default_time_limit_s';
update public.app_settings set value = '3' where key = 'exam.default_max_attempts';

select tests.authenticate_as(tests.uid('editor'));
insert into saved values ('exam', (public.save_assessment(
  jsonb_build_object('kind', 'exam', 'title', 'Builder exam', 'section_id', tests.uid('section'),
    'time_limit_s', null, 'max_attempts', null, 'published', false),
  jsonb_build_array(jsonb_build_object('question_id', tests.uid('question1'), 'marks', 2))
) ->> 'id')::uuid);
select results_eq(
  $$ select time_limit_s, max_attempts from public.assessments where id = (select id from saved where name = 'exam') $$,
  $$ values (900, 3) $$,
  'an exam saved without limits takes the admin''s defaults'
);

insert into saved values ('lesson', public.import_lesson_pack(tests.uid('section'), $json$
{
  "format": "ig-skool/lesson-pack", "version": 1,
  "lesson": { "title": "Pack without limits", "summary": "", "notes_md": "Notes" },
  "questions": [
    { "ref": "a", "type": "numeric", "stem_md": "Value", "options": null,
      "answer_key": {"value": 2}, "solution_md": "", "marks": 2, "calculator": false, "tags": [] }
  ],
  "exam": { "title": "Exam", "questions": [{ "ref": "a" }] }
}
$json$::jsonb));
select results_eq(
  $$ select time_limit_s, max_attempts from public.assessments
     where kind = 'exam' and lesson_id = (select id from saved where name = 'lesson') $$,
  $$ values (900, 3) $$,
  'a pack exam without limits takes the admin''s defaults'
);

select lives_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'exam', 'title', 'Builder exam', 'section_id', tests.uid('section'),
         'time_limit_s', 600, 'max_attempts', 1, 'published', false),
       '[]', (select id from saved where name = 'exam')) $$,
  'an editor saves typed limits'
);
select results_eq(
  $$ select time_limit_s, max_attempts from public.assessments where id = (select id from saved where name = 'exam') $$,
  $$ values (600, 1) $$,
  'limits the editor types are kept'
);

select * from finish();
