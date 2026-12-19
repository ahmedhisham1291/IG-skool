-- W181 (docs/adr/0108): a school year's lessons in the books the schools teach from. Year 8 kids
-- study from two books, so a section (unit) names its book (`Learner 8`, `Learner 9`) and the phone
-- groups the units under it. A lesson that teaches a topic of both books has one home unit
-- (lessons.section_id) and is also shown in a unit of the other book through lesson_placements:
-- one lesson, one video, quiz, exam, lab and one set of progress, attempts and grades, shown twice.
--
-- Counting: a subject counts each lesson once (v_subject_progress is unchanged, it reads
-- v_lesson_progress, one row per lesson). A unit counts every lesson shown in it, its own and the
-- ones placed in it, so a both-books lesson counts in a unit of each book; a unit's end-of-unit
-- test waits for every lesson shown in the unit.

alter table public.sections add column book text
  constraint sections_book_length check (book is null or char_length(book) between 1 and 60);
comment on column public.sections.book is
  'The book the unit follows (`Learner 8`), shown as a heading over its units; null: no heading (W181).';

-- Its own id as the primary key: with (lesson_id, section_id) as the key PostgREST would see a
-- second, many-to-many relationship between lessons and sections and refuse every embedding of
-- one in the other that does not name its foreign key.
create table public.lesson_placements (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  section_id uuid not null references public.sections (id) on delete cascade,
  position integer not null default 0 check (position between 0 and 100000),
  created_at timestamptz not null default now(),
  constraint lesson_placements_once unique (lesson_id, section_id)
);
comment on table public.lesson_placements is
  'A lesson shown in a second unit of its own subject, besides its home unit (lessons.section_id). Never a copy: progress, attempts and grades stay on the one lesson (W181).';
create index lesson_placements_section_idx on public.lesson_placements (section_id, position);

-- A placement stays in the lesson's own subject (so in its school year) and is never its home unit.
create function public.check_lesson_placement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_home uuid;
  v_home_subject uuid;
  v_subject uuid;
begin
  select l.section_id into v_home from public.lessons l where l.id = new.lesson_id;
  select s.subject_id into v_home_subject from public.sections s where s.id = v_home;
  select s.subject_id into v_subject from public.sections s where s.id = new.section_id;
  if new.section_id = v_home then
    raise exception 'a lesson is not placed in its own unit' using errcode = '23514';
  end if;
  if v_subject is distinct from v_home_subject then
    raise exception 'a lesson is placed only in a unit of its own subject' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.check_lesson_placement() from public, anon, authenticated;

create trigger lesson_placements_check before insert or update on public.lesson_placements
  for each row execute function public.check_lesson_placement();

-- A lesson moved to another unit drops a placement that the move made its home or that is now in
-- another subject; a unit moved to another subject drops the placements that left their subject.
create function public.prune_lesson_placements()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_table_name = 'lessons' then
    delete from public.lesson_placements p
    using public.sections s
    where p.lesson_id = new.id and s.id = p.section_id
      and (p.section_id = new.section_id
        or s.subject_id is distinct from (select h.subject_id from public.sections h where h.id = new.section_id));
  else
    delete from public.lesson_placements p
    using public.lessons l, public.sections h, public.sections s
    where l.id = p.lesson_id and h.id = l.section_id and s.id = p.section_id
      and (p.section_id = new.id or l.section_id = new.id)
      and h.subject_id is distinct from s.subject_id;
  end if;
  return null;
end;
$$;
revoke all on function public.prune_lesson_placements() from public, anon, authenticated;

create trigger lessons_prune_placements after update of section_id on public.lessons
  for each row when (old.section_id is distinct from new.section_id)
  execute function public.prune_lesson_placements();
create trigger sections_prune_placements after update of subject_id on public.sections
  for each row when (old.subject_id is distinct from new.subject_id)
  execute function public.prune_lesson_placements();

alter table public.lesson_placements enable row level security;
revoke all on public.lesson_placements from anon, authenticated;
grant select, insert, update, delete on public.lesson_placements to authenticated;
create policy strong_session on public.lesson_placements as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
-- Readable with the lesson and the unit: their own policies (published, school year) decide.
create policy "lesson_placements: read with the lesson and unit" on public.lesson_placements
  for select to authenticated
  using (
    exists (select 1 from public.lessons l where l.id = lesson_placements.lesson_id)
    and exists (select 1 from public.sections s where s.id = lesson_placements.section_id)
  );
create policy "lesson_placements: editor insert" on public.lesson_placements
  for insert to authenticated with check ((select public.is_editor()));
create policy "lesson_placements: editor update" on public.lesson_placements
  for update to authenticated
  using ((select public.is_editor())) with check ((select public.is_editor()));
create policy "lesson_placements: editor delete" on public.lesson_placements
  for delete to authenticated using ((select public.is_editor()));

-- The progress views: a unit counts its placed lessons; its end-of-unit test waits for them.
CREATE OR REPLACE VIEW "public"."v_section_progress" WITH ("security_invoker"='true') AS
 SELECT "k"."id" AS "kid_id",
    "s"."id" AS "section_id",
    "count"("lp"."lesson_id") AS "lessons_total",
    "count"("lp"."completed_at") AS "lessons_completed",
        CASE
            WHEN ("count"("lp"."lesson_id") = 0) THEN (0)::numeric
            ELSE "round"(((100.0 * ("count"("lp"."completed_at"))::numeric) / ("count"("lp"."lesson_id"))::numeric), 2)
        END AS "completed_pct",
    "round"("avg"("lp"."best_exam_pct"), 2) AS "avg_best_exam_pct",
    "s"."subject_id",
    "s"."title" AS "section_title",
    "s"."position" AS "section_position",
    "max"("lp"."last_activity_at") AS "last_activity_at",
    "s"."book"
   FROM ((("public"."profiles" "k"
     CROSS JOIN "public"."sections" "s")
     JOIN "public"."subjects" "su" ON ((("su"."id" = "s"."subject_id") AND "su"."published" AND ("su"."school_year" = "k"."school_year"))))
     LEFT JOIN "public"."v_lesson_progress" "lp" ON ((("lp"."kid_id" = "k"."id") AND (("lp"."section_id" = "s"."id") OR (EXISTS ( SELECT 1
           FROM "public"."lesson_placements" "pl"
          WHERE (("pl"."lesson_id" = "lp"."lesson_id") AND ("pl"."section_id" = "s"."id"))))) AND "public"."lesson_completable"("lp"."lesson_id"))))
  WHERE (("k"."role" = 'kid'::"public"."app_role") AND "s"."published")
  GROUP BY "k"."id", "s"."id", "s"."subject_id", "s"."title", "s"."position", "s"."book";

CREATE OR REPLACE VIEW "public"."v_unit_test_progress" WITH ("security_invoker"='true') AS
 WITH "tests" AS (
         SELECT "a"."id" AS "assessment_id",
            "a"."title",
            "a"."time_limit_s",
            "a"."max_attempts",
            "s"."id" AS "section_id",
            "s"."position" AS "section_position",
            "su"."id" AS "subject_id",
            "su"."position" AS "subject_position",
            "su"."school_year"
           FROM (("public"."assessments" "a"
             JOIN "public"."sections" "s" ON (("s"."id" = "a"."section_id")))
             JOIN "public"."subjects" "su" ON (("su"."id" = "s"."subject_id")))
          WHERE (("a"."kind" = 'exam'::"public"."assessment_kind") AND ("a"."lesson_id" IS NULL) AND "a"."published" AND "s"."published" AND "su"."published")
        ), "tries" AS (
         SELECT "t"."kid_id",
            "t"."assessment_id",
            "count"(*) AS "attempts_used",
            "max"("round"((((100)::numeric * "t"."score") / "t"."max_score"), 2)) FILTER (WHERE (("t"."status" = 'submitted'::"public"."attempt_status") AND ("t"."score" IS NOT NULL) AND ("t"."max_score" > (0)::numeric))) AS "best_pct",
            "bool_or"(("t"."status" = 'in_progress'::"public"."attempt_status")) AS "in_progress",
            "max"(COALESCE("t"."submitted_at", "t"."started_at")) AS "last_attempt_at"
           FROM "public"."attempts" "t"
          GROUP BY "t"."kid_id", "t"."assessment_id"
        )
 SELECT "k"."id" AS "kid_id",
    "tests"."subject_id",
    "tests"."subject_position",
    "tests"."section_id",
    "tests"."section_position",
    "tests"."assessment_id",
    "tests"."title",
    "tests"."time_limit_s",
    "tests"."max_attempts",
    (COALESCE("tr"."attempts_used", (0)::bigint))::integer AS "attempts_used",
    "tr"."best_pct",
    "tr"."last_attempt_at",
        CASE
            WHEN COALESCE("tr"."in_progress", false) THEN 'in_progress'::"text"
            WHEN ("tr"."best_pct" IS NOT NULL) THEN 'done'::"text"
            WHEN ("tr"."attempts_used" IS NOT NULL) THEN 'tried'::"text"
            ELSE 'not_started'::"text"
        END AS "status",
    "lc"."lessons_done",
    "lc"."lessons_total",
    ("lc"."lessons_done" < "lc"."lessons_total") AS "locked"
   FROM ((("public"."profiles" "k"
     JOIN "tests" ON (("tests"."school_year" = "k"."school_year")))
     LEFT JOIN "tries" "tr" ON ((("tr"."kid_id" = "k"."id") AND ("tr"."assessment_id" = "tests"."assessment_id"))))
     CROSS JOIN LATERAL ( SELECT ("count"(*))::integer AS "lessons_total",
            ("count"(*) FILTER (WHERE ("p"."completed_at" IS NOT NULL)))::integer AS "lessons_done"
           FROM ("public"."lessons" "l"
             LEFT JOIN "public"."lesson_progress" "p" ON ((("p"."lesson_id" = "l"."id") AND ("p"."kid_id" = "k"."id"))))
          WHERE ((("l"."section_id" = "tests"."section_id") OR (EXISTS ( SELECT 1
                   FROM "public"."lesson_placements" "pl"
                  WHERE (("pl"."lesson_id" = "l"."id") AND ("pl"."section_id" = "tests"."section_id"))))) AND ("l"."status" = 'published'::"public"."lesson_status") AND "public"."lesson_completable"("l"."id"))) "lc")
  WHERE ("k"."role" = 'kid'::"public"."app_role");

-- The lessons placed in units, for the outline of the phone (one call beside kid_lesson_progress):
-- only live lessons of the kid's year in published units, for whoever may see the kid.
create function public.kid_lesson_placements(p_kid uuid)
returns table (lesson_id uuid, section_id uuid, "position" integer)
language plpgsql
stable
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select p.lesson_id, p.section_id, p.position
    from public.lesson_placements p
    join public.v_lesson_progress v on v.kid_id = p_kid and v.lesson_id = p.lesson_id
    join public.sections s on s.id = p.section_id and s.published
    order by s.position, p.position, p.lesson_id;
end;
$$;
revoke all on function public.kid_lesson_placements(uuid) from public, anon;
grant execute on function public.kid_lesson_placements(uuid) to authenticated;

-- Publishing: a placed unit is published with its lesson; a unit test waits for placed lessons.
create or replace function public.publish_content_lesson(p_lesson_id uuid)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_source public.content_sources;
  v_status public.lesson_status;
  v_section uuid;
  v_subject uuid;
begin
  select l.status, l.section_id into v_status, v_section
  from public.lessons l where l.id = p_lesson_id for update;
  select s.* into v_source from public.content_sources s where s.lesson_id = p_lesson_id for update;
  if not found then
    raise exception 'content source not found' using errcode = 'P0002';
  end if;
  if v_source.pack_hash is null then
    raise exception 'the import of this lesson has not finished' using errcode = '55000';
  end if;

  if v_status = 'draft'
    and v_source.published_pack_hash is not null
    and v_source.published_pack_hash = v_source.pack_hash
    and v_source.published_video_hash is not distinct from v_source.video_hash then
    return 'kept_hidden';
  end if;

  if v_status = 'draft' then
    update public.lessons set status = 'published' where id = p_lesson_id;
    update public.assessments a set published = true
    where a.lesson_id = p_lesson_id and not a.published
      and exists (select 1 from public.assessment_questions aq where aq.assessment_id = a.id);
    select s.subject_id into v_subject from public.sections s where s.id = v_section;
    update public.sections set published = true
    where id = v_section and not published and not ever_published;
    update public.subjects set published = true
    where id = v_subject and not published and not ever_published;
  end if;

  -- W181: the units the lesson is also shown in follow it, like its own unit (never one staff hid).
  update public.sections s set published = true
  where s.id in (select p.section_id from public.lesson_placements p where p.lesson_id = p_lesson_id)
    and not s.published and not s.ever_published
    and exists (select 1 from public.lessons l where l.id = p_lesson_id and l.status = 'published');

  update public.content_sources set
    published_pack_hash = pack_hash,
    published_video_hash = video_hash
  where source_key = v_source.source_key;
  return 'published';
end;
$$;

create or replace function public.publish_unit_test(p_assessment_id uuid)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  v_section uuid;
  v_published boolean;
  v_known public.content_unit_tests;
  v_waiting integer;
begin
  select a.section_id, a.published into v_section, v_published from public.assessments a
  where a.id = p_assessment_id and a.kind = 'exam' and a.lesson_id is null
  for update;
  if v_section is null then
    raise exception 'not a unit test' using errcode = 'P0002';
  end if;
  select u.* into v_known from public.content_unit_tests u
  where u.assessment_id = p_assessment_id for update;
  select count(*) filter (where l.status <> 'published') + case when count(*) = 0 then 1 else 0 end
  into v_waiting
  from public.lessons l
  where l.section_id = v_section
    or l.id in (select p.lesson_id from public.lesson_placements p where p.section_id = v_section);
  if v_waiting = 0 then
    if not v_published and v_known.published_test_hash is not null
      and v_known.published_test_hash = v_known.test_hash then
      return 0;
    end if;
    update public.assessments set published = true where id = p_assessment_id and not published;
    update public.content_unit_tests set published_test_hash = test_hash
    where assessment_id = p_assessment_id and test_hash is not null;
  end if;
  return v_waiting;
end;
$$;
