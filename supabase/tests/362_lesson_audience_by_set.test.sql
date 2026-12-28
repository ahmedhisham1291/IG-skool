-- B-27 (28 December; docs/adr/0079, addendum): the audience of a new lesson asked
-- can_access_lesson() for every kid and again for every page. kids_who_can_open() is its set form.
-- This file keeps the two one, over every kind of kid and lesson, with the content open to all and
-- not, and unfinished lessons hidden and shown; writes out who hears of every kind of event; and
-- counts the calls, as 359 does.
begin;
create extension if not exists pgtap with schema extensions;

select plan(48);

select tests.make_world();
delete from public.app_settings where key in ('free_period', 'feature.complete_lessons_only');
create function pg_temp.id(k text) returns uuid language sql immutable as $$ select md5('362-' || k)::uuid $$;

-- The kids: what each has. "away" is deactivated, "fatherless" has a deactivated parent, nobody has
-- a consent row, "quiet" takes no pushes.
create temp table people (tag text primary key, parent text, year smallint);
insert into people values ('none', 'p', 7), ('entitled', 'p', 7), ('entitled_y12', 'p', 12), ('expired', 'p', 8), ('later', 'p', 9),
  ('one_subject', 'p', 9), ('quiet', 'p', 10), ('away', 'p', 7), ('fatherless', 'gone', 11), ('of_admin', null, 7);
select tests.create_user(pg_temp.id('p'), 'parent'), tests.create_user(pg_temp.id('gone'), 'parent');
select tests.create_user(pg_temp.id(tag), 'kid', 'k362_' || tag, coalesce(pg_temp.id(parent), tests.uid('admin'))) from people;
update public.profiles p set school_year = x.year from people x where p.id = pg_temp.id(x.tag);
update public.profiles set deactivated_at = now() where id in (pg_temp.id('away'), pg_temp.id('gone'));
insert into public.notification_prefs (user_id, push) values (pg_temp.id('quiet'), false);
insert into public.entitlements (user_id, subject_id, starts_at, ends_at) values
  (pg_temp.id('entitled'), null, now() - interval '1 day', null),
  (pg_temp.id('entitled_y12'), null, now() - interval '1 day', now() + interval '1 day'),
  (pg_temp.id('expired'), null, now() - interval '2 days', now() - interval '1 day'),
  (pg_temp.id('later'), null, now() + interval '1 day', null),
  (pg_temp.id('one_subject'), tests.uid('subject'), now() - interval '1 day', null),
  (pg_temp.id('away'), null, now() - interval '1 day', null),
  (pg_temp.id('fatherless'), null, now() - interval '1 day', null);

-- The lessons, every one with all its parts unless its name says otherwise.
insert into public.subjects (id, slug, title, published, school_year) values
  (pg_temp.id('on'), 's362-on', 'On', true, 9), (pg_temp.id('off'), 's362-off', 'Off', false, 8);
insert into public.sections (id, subject_id, title, position, published) values
  (pg_temp.id('shown'), pg_temp.id('on'), 'Shown', 1, true), (pg_temp.id('hidden'), pg_temp.id('on'), 'Hidden', 2, false),
  (pg_temp.id('off_unit'), pg_temp.id('off'), 'Off', 1, true);
create temp table cases (tag text primary key, unit text);
insert into cases values ('paid', 'shown'), ('free', 'shown'), ('no_lab', 'shown'), ('free_no_lab', 'shown'), ('soon', 'shown'),
  ('draft', 'shown'), ('withdrawn', 'shown'), ('recap', 'shown'), ('in_hidden_unit', 'hidden'), ('in_hidden_subject', 'off_unit');
insert into public.lessons (id, section_id, title, position, status, kind, is_free)
select pg_temp.id('l:' || tag), pg_temp.id(unit), case when tag = 'recap' then 'Recap: ' else '' end || tag, row_number() over (order by tag), 'draft',
  case when tag = 'recap' then 'recap' else 'lesson' end, tag like 'free%'
from cases;
select tests.complete_lessons(array(select pg_temp.id('l:' || tag) from cases where tag not in ('soon', 'recap')));
update public.lessons set notes_md = 'Notes', lab_slug = 'y7-test-lab' where id = pg_temp.id('l:recap');
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status) values (pg_temp.id('l:recap'), 'play-362', 300, 'ready');
update public.lessons set lab_slug = null where id in (pg_temp.id('l:no_lab'), pg_temp.id('l:free_no_lab'));
update public.lessons set withdrawn_on = current_date, withdrawn_reason = 'Merged into another lesson' where id = pg_temp.id('l:withdrawn');
update public.lessons set status = 'published' where id in (select pg_temp.id('l:' || tag) from cases where tag not in ('draft', 'withdrawn'));

-- Which of this file's kids an event names, by their tags.
create function pg_temp.told(p_kind text, p_entity uuid) returns text[] language sql as $$
  select coalesce(array_agg(coalesce(x.tag, 'p') || case a.recipient when 'kid' then '' else ':' || a.recipient end
    order by x.tag collate "C", a.recipient), '{}')
  from public.notification_audience(p_kind, p_entity) a
  left join people x on pg_temp.id(x.tag) = a.kid_id
  where a.user_id in (select pg_temp.id(tag) from people union all values (pg_temp.id('p')), (pg_temp.id('gone')), (tests.uid('admin'))) $$;
create function pg_temp.open_kids(p_lesson text) returns text[] language sql as $$
  select coalesce(array_agg(x.tag order by x.tag collate "C"), '{}') from people x
  where pg_temp.id(x.tag) in (select public.kids_who_can_open(pg_temp.id('l:' || p_lesson))) $$;
create function pg_temp.agrees(p_what text) returns text language sql as $$
  select set_eq(
    'select l.id as lesson, o.id as kid from public.lessons l cross join lateral public.kids_who_can_open(l.id) as o(id)',
    $q$ select l.id as lesson, k.id as kid from public.lessons l join public.profiles k on k.role = 'kid'
        where public.can_access_lesson(k.id, l.id) $q$, p_what) $$;

-- The two forms agree, and who may open what is written out -----------------------------------------
create temp table everyone as select array_agg(tag order by tag collate "C") as tags from people where tag <> 'away';
insert into public.app_settings (key, value) values ('free_period', 'true');
select pg_temp.agrees('open to all: the set and the per-kid answer');
select is(pg_temp.open_kids('paid'), (select tags from everyone), 'open to all: every active kid of every year, with or without a consent row');
select is(pg_temp.open_kids('no_lab') || pg_temp.open_kids('soon') || pg_temp.open_kids('draft') || pg_temp.open_kids('withdrawn')
  || pg_temp.open_kids('in_hidden_unit') || pg_temp.open_kids('in_hidden_subject'), '{}'::text[],
  'nobody opens an unfinished, coming-soon, draft, withdrawn or hidden lesson');
select tests.show_unfinished_lessons();
select pg_temp.agrees('open to all, unfinished lessons shown: the same');
select is(pg_temp.open_kids('soon'), (select tags from everyone), 'then a coming-soon lesson opens');
delete from public.app_settings where key = 'feature.complete_lessons_only';

update public.app_settings set value = 'false' where key = 'free_period';
select pg_temp.agrees('paid: the set and the per-kid answer');
select is(pg_temp.open_kids('paid'), array['entitled', 'entitled_y12', 'fatherless'], 'paid: only a kid with a current entitlement to everything');
select is(pg_temp.open_kids('free'), (select tags from everyone), 'paid: a free lesson is open to every active kid');
select is(pg_temp.open_kids('free_no_lab'), '{}'::text[], 'a free lesson that is not live is open to nobody');
select tests.show_unfinished_lessons();
select pg_temp.agrees('paid, unfinished lessons shown: the same');
delete from public.app_settings where key in ('free_period', 'feature.complete_lessons_only');
select pg_temp.agrees('no free_period row: the same');
select is(pg_temp.open_kids('paid'), array['entitled', 'entitled_y12', 'fatherless'], 'and a missing row opens nothing');
select is_empty($$ select public.kids_who_can_open(gen_random_uuid()) union all select public.kids_who_can_open(null) $$,
  'a lesson that is gone is open to nobody');

-- A new lesson ---------------------------------------------------------------------------------------
select is(pg_temp.told('lesson_published', pg_temp.id('l:paid')), array['entitled', 'entitled_y12', 'fatherless'], 'a new lesson: the kids who can open it, no parent');
select is(pg_temp.told('lesson_published', pg_temp.id('l:free')), (select tags from everyone), 'a new free lesson: every active kid');
select is(pg_temp.told('lesson_published', pg_temp.id('l:recap')), '{}'::text[], 'a recap item is announced to nobody');
insert into public.app_settings (key, value) values ('free_period', 'true');
select is(pg_temp.told('lesson_published', pg_temp.id('l:paid')), (select tags from everyone), 'open to all: every active kid');
select is(pg_temp.told('lesson_published', pg_temp.id('l:recap')), '{}'::text[], 'open to all: still nobody for a recap item');
select is_empty(format('select 1 from public.notification_audience(%L, %L)', 'lesson_published', pg_temp.id('l:' || tag)), 'nobody hears of: ' || tag)
from cases where tag in ('no_lab', 'soon', 'draft', 'withdrawn', 'in_hidden_unit') order by tag;

-- A file ---------------------------------------------------------------------------------------------
insert into public.classes (id, subject_id, name, teacher_id) values (pg_temp.id('class'), pg_temp.id('on'), 'Class', tests.uid('teacher1'));
insert into public.class_members (class_id, kid_id) select pg_temp.id('class'), pg_temp.id(t) from unnest(array['none', 'entitled', 'away']) t;
insert into public.attachments (id, lesson_id, class_id, kid_id, kind, url)
select pg_temp.id('a:' || tag), pg_temp.id('l:' || lesson), pg_temp.id(class), pg_temp.id(kid), 'link', 'https://example.com/' || tag
from (values ('all', 'paid', null, null), ('recap', 'recap', null, null), ('class', 'paid', 'class', null), ('one', 'paid', null, 'none'), ('one_away', 'paid', null, 'away'),
  ('one_fatherless', 'paid', null, 'fatherless'), ('hidden', 'soon', null, null), ('hidden_one', 'soon', null, 'none'), ('hidden_class', 'soon', 'class', null))
  x(tag, lesson, class, kid);
select is(pg_temp.told('attachment_added', pg_temp.id('a:all')), (select tags from everyone), 'a file on a lesson: every kid who can open it');
select is(pg_temp.told('attachment_added', pg_temp.id('a:recap')), (select tags from everyone), 'also on a recap item');
select is(pg_temp.told('attachment_added', pg_temp.id('a:class')), array['entitled', 'none'], 'a file for a class: its active kids');
select is(pg_temp.told('attachment_added', pg_temp.id('a:one')), array['none', 'none:parent'], 'a file for one kid: the kid and the parent');
select is(pg_temp.told('attachment_added', pg_temp.id('a:one_away')), '{}'::text[], 'for a deactivated kid: nobody');
select is(pg_temp.told('attachment_added', pg_temp.id('a:one_fatherless')), array['fatherless'], 'a deactivated parent is not told');
select is(pg_temp.told('attachment_added', pg_temp.id('a:hidden')) || pg_temp.told('attachment_added', pg_temp.id('a:hidden_one'))
  || pg_temp.told('attachment_added', pg_temp.id('a:hidden_class')), '{}'::text[], 'a file on a lesson that is not live: nobody');
update public.app_settings set value = 'false' where key = 'free_period';
select is(pg_temp.told('attachment_added', pg_temp.id('a:class')), array['entitled'], 'paid: of the class, those who can open the lesson');
select is(pg_temp.told('attachment_added', pg_temp.id('a:one')), '{}'::text[], 'paid: neither the kid who cannot nor the parent');
update public.app_settings set value = 'true' where key = 'free_period';

-- Every other kind -----------------------------------------------------------------------------------
insert into public.attempts (id, assessment_id, kid_id, status, submitted_at, score, max_score)
select pg_temp.id('t:' || tag), tests.uid('exam1'), pg_temp.id(tag), 'submitted', now(), 5, 10 from unnest(array['none', 'away', 'fatherless']) tag;
select is(array[pg_temp.told('exam_result', pg_temp.id('t:none')) , array['none', 'none:parent']]
  || pg_temp.told('exam_result', tests.uid('attempt1')), array[array['none', 'none:parent'], array['none', 'none:parent']],
  'an exam result: the kid and the parent, and of another family nobody here');
select is(pg_temp.told('exam_result', pg_temp.id('t:away')) || pg_temp.told('exam_result', pg_temp.id('t:fatherless')), array['fatherless'], 'without the deactivated');
insert into public.device_codes (id, kid_id, created_by, code_hash, used_at) values
  (pg_temp.id('c:used'), pg_temp.id('none'), pg_temp.id('p'), md5('a') || md5('b'), now()),
  (pg_temp.id('c:open'), pg_temp.id('quiet'), pg_temp.id('p'), md5('c') || md5('d'), null);
select is(pg_temp.told('kid_signed_in', pg_temp.id('c:used')) || pg_temp.told('kid_signed_in', pg_temp.id('c:open')), array['none:parent'], 'a sign-in: the parent, once the code is used');
select is(pg_temp.told('kid_added', pg_temp.id('none')) || pg_temp.told('kid_added', pg_temp.id('away')) || pg_temp.told('kid_added', pg_temp.id('of_admin')),
  array['none:parent'], 'a kid added: the parent');
insert into public.audit_log (id, action, entity, entity_id) values
  (pg_temp.id('g:code'), 'device_code.create_for_parent', 'profiles', pg_temp.id('none')::text),
  (pg_temp.id('g:other'), 'device_code.other', 'profiles', pg_temp.id('none')::text);
insert into public.audit_log (id, action, entity, entity_id)
select pg_temp.id('g:' || k), 'account.' || k, 'profiles', pg_temp.id('p')::text from unnest(array['password_changed', 'number_changed', 'email_changed', 'new_device']) k;
select is(pg_temp.told('kid_code_made', pg_temp.id('g:code')) || pg_temp.told('kid_code_made', pg_temp.id('g:other')), array['none:parent'], 'a code an admin made: the parent');
select is(array(select k || '=' || array_to_string(pg_temp.told(k, pg_temp.id('g:' || k)), ',') from unnest(array['password_changed', 'number_changed', 'email_changed', 'new_device']) k),
  array['password_changed=p:self', 'number_changed=p:self', 'email_changed=p:self', 'new_device=p:self'], 'news of an account: its owner');
select is(pg_temp.told('password_changed', pg_temp.id('g:new_device')) || pg_temp.told('nonsense', pg_temp.id('l:free')), '{}'::text[], 'a kind that does not fit its row, or is none: nobody');

-- The list the function reads -----------------------------------------------------------------------
select is(public.notification_audience_list('attachment_added', pg_temp.id('a:one')),
  (select jsonb_agg(jsonb_build_object('user_id', x.id, 'recipient', x.r, 'kid_id', pg_temp.id('none'), 'kid_first_name', (select display_name from public.profiles where id = pg_temp.id('none'))) order by x.id)
   from (values (pg_temp.id('none'), 'kid'), (pg_temp.id('p'), 'parent')) x(id, r)), 'the list holds the rows, by user id');
select results_eq(
  format($$ select (e ->> 'user_id')::uuid, e ->> 'recipient', (e ->> 'kid_id')::uuid, e ->> 'kid_first_name'
    from jsonb_array_elements(public.notification_audience_list('lesson_published', %L)) with ordinality x(e, n) order by n $$, pg_temp.id('l:free')),
  format('select * from public.notification_audience(%L, %L) order by user_id, recipient, kid_id', 'lesson_published', pg_temp.id('l:free')), 'every kid, in one order');
select is(public.notification_audience_list('lesson_published', gen_random_uuid()), '[]'::jsonb, 'an empty audience is an empty list, not null');

select ok(not has_function_privilege(r, 'public.notification_audience_list(text, uuid)', 'execute') and not has_function_privilege(r, 'public.notification_audience(text, uuid)', 'execute')
  and not has_function_privilege(r, 'public.kids_who_can_open(uuid)', 'execute'), r || ' may ask for no audience') from unnest(array['anon', 'authenticated']) r;
set local role service_role;
select lives_ok($$ select public.notification_audience_list('kid_added', gen_random_uuid()) $$, 'the service role reads the list');
reset role;

-- What it costs --------------------------------------------------------------------------------------
-- lesson_is_live() is asked by name, so a wrapper can count it: it used to be asked for every kid.
create temporary sequence live_calls;
alter function public.lesson_is_live(uuid) rename to counted_lesson_is_live;
create function public.lesson_is_live(lesson uuid) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  perform nextval('pg_temp.live_calls');
  return public.counted_lesson_is_live(lesson);
end $$;
create function pg_temp.live_calls(p_kind text, p_entity uuid) returns bigint language plpgsql as $$
begin
  perform setval('pg_temp.live_calls', 1, false);
  perform count(*) from public.notification_audience(p_kind, p_entity);
  return nextval('pg_temp.live_calls') - 1;
end $$;
select is(pg_temp.live_calls('lesson_published', pg_temp.id('l:paid')), 1::bigint, 'a new lesson: whether it is live is asked once, not per kid');
select is(pg_temp.live_calls('attachment_added', pg_temp.id('a:all')), 1::bigint, 'and once for a file on a whole lesson');
select cmp_ok(pg_temp.live_calls('attachment_added', pg_temp.id('a:one')), '<=', 1::bigint, 'and for a file for one kid it is not asked for the others');

select * from finish();
rollback;
