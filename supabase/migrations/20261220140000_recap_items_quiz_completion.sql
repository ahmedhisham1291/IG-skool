-- W192, docs/adr/0112: recap items, common mistakes, completion by the quiz, chapter grades, and
-- the one clearing of kids' history before launch (allowed by the owner on 20 Dec 2026: "You can
-- delete all history as till now the app not launched").
--
-- 1. lessons.kind: 'lesson' (a one-topic lesson) or 'recap' (an older video that covers several
--    lessons, listed after the last of them). lessons.mistakes: the lesson's common mistakes, a
--    list of at most 4 items { wrong_md, why_md, right_md } (shape checked here and by the shared
--    zod schema).
-- 2. lesson_recap_covers: which lessons a recap item covers, in the same subject. Readable with
--    both lessons (their own policies decide), written by editors and the service role.
-- 3. lesson_completable(): a one-topic lesson with a ready video or a published quiz. A recap item
--    never completes and is never counted, so it never locks a chapter exam.
-- 4. A unit's and a subject's avg_best_exam_pct now read the chapter exams (the unit's end-of-unit
--    test): a unit shows its kid's best chapter exam percentage, a subject the average of those.
--    Same columns in the same order.
-- 5. The clearing: every attempt answer, attempt and lesson progress row. No account, family,
--    kid, consent, class, audit row, notification, content row, question, key or video is touched.

alter table public.lessons
  add column kind text not null default 'lesson' constraint lessons_kind_check check (kind in ('lesson', 'recap'));
comment on column public.lessons.kind is
  'lesson: a one-topic lesson; recap: an older video covering several lessons, never counted (W192, adr 0112).';

create function public.lesson_mistakes_ok(p jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p) = 'array' and jsonb_array_length(p) <= 4
    and not exists (
      select 1 from jsonb_array_elements(p) m
      where jsonb_typeof(m) <> 'object'
        or (select count(*) from jsonb_object_keys(m)) <> 3
        or jsonb_typeof(m -> 'wrong_md') is distinct from 'string'
        or jsonb_typeof(m -> 'why_md') is distinct from 'string'
        or jsonb_typeof(m -> 'right_md') is distinct from 'string'
        or length(m ->> 'wrong_md') not between 1 and 2000
        or length(m ->> 'why_md') not between 1 and 2000
        or length(m ->> 'right_md') not between 1 and 2000
    )
$$;

alter table public.lessons
  add column mistakes jsonb not null default '[]'::jsonb
    constraint lessons_mistakes_check check (public.lesson_mistakes_ok(mistakes));
revoke all on function public.lesson_mistakes_ok(jsonb) from public, anon;
grant execute on function public.lesson_mistakes_ok(jsonb) to authenticated;
comment on column public.lessons.mistakes is
  'Common mistakes of the lesson: at most 4 of { wrong_md, why_md, right_md } (W192, adr 0112).';

create table public.lesson_recap_covers (
  recap_id uuid not null references public.lessons (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recap_id, lesson_id)
);
comment on table public.lesson_recap_covers is
  'The lessons a recap item covers, in the same subject (W192, adr 0112).';
create index lesson_recap_covers_lesson_idx on public.lesson_recap_covers (lesson_id);

create function public.check_lesson_recap_cover()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.lessons where id = new.recap_id and kind = 'recap') then
    raise exception 'a recap cover starts at a recap item' using errcode = '23514';
  end if;
  if not exists (select 1 from public.lessons where id = new.lesson_id and kind = 'lesson') then
    raise exception 'a recap covers one-topic lessons only' using errcode = '23514';
  end if;
  if (select s.subject_id from public.lessons l join public.sections s on s.id = l.section_id where l.id = new.recap_id)
     is distinct from
     (select s.subject_id from public.lessons l join public.sections s on s.id = l.section_id where l.id = new.lesson_id) then
    raise exception 'a recap covers lessons of its own subject' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.check_lesson_recap_cover() from public, anon, authenticated;
create trigger lesson_recap_covers_check before insert or update on public.lesson_recap_covers
  for each row execute function public.check_lesson_recap_cover();

alter table public.lesson_recap_covers enable row level security;
revoke all on public.lesson_recap_covers from anon, authenticated;
grant select, insert, update, delete on public.lesson_recap_covers to authenticated;
create policy strong_session on public.lesson_recap_covers as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy "lesson_recap_covers: read with both lessons" on public.lesson_recap_covers
  for select to authenticated
  using (
    exists (select 1 from public.lessons l where l.id = lesson_recap_covers.recap_id)
    and exists (select 1 from public.lessons l where l.id = lesson_recap_covers.lesson_id)
  );
create policy "lesson_recap_covers: editor insert" on public.lesson_recap_covers
  for insert to authenticated with check ((select public.is_editor()));
create policy "lesson_recap_covers: editor update" on public.lesson_recap_covers
  for update to authenticated
  using ((select public.is_editor())) with check ((select public.is_editor()));
create policy "lesson_recap_covers: editor delete" on public.lesson_recap_covers
  for delete to authenticated using ((select public.is_editor()));

-- A one-topic lesson completes by its video (when it has a ready one) and its quiz (when it has a
-- published one); with neither it cannot complete. A recap item never does.
create or replace function public.lesson_completable(p_lesson uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (select 1 from public.lessons l where l.id = p_lesson and l.kind = 'lesson')
    and (
      exists (
        select 1 from public.lesson_videos v
        where v.lesson_id = p_lesson and v.status = 'ready' and coalesce(v.duration_s, 0) > 0
      ) or exists (
        select 1 from public.assessments a
        where a.lesson_id = p_lesson and a.kind = 'quiz' and a.published
      )
    );
$$;

-- A kid's best percentage on a chapter's exam (the unit's end-of-unit test); null before one is
-- submitted. Runs as the caller, so the attempts policies decide.
create function public.chapter_exam_best_pct(p_kid uuid, p_section uuid)
returns numeric
language sql
stable
set search_path = ''
as $$
  select max(round(100 * t.score / t.max_score, 2))
  from public.attempts t
  join public.assessments a on a.id = t.assessment_id
  where t.kid_id = p_kid and a.section_id = p_section and a.lesson_id is null and a.kind = 'exam'
    and t.status = 'submitted' and t.score is not null and t.max_score > 0
$$;
revoke all on function public.chapter_exam_best_pct(uuid, uuid) from public, anon;
grant execute on function public.chapter_exam_best_pct(uuid, uuid) to authenticated;

create or replace view public.v_section_progress with (security_invoker = true) as
SELECT k.id AS kid_id,
    s.id AS section_id,
    COALESCE(lp.lessons_total, (0)::bigint) AS lessons_total,
    COALESCE(lp.lessons_completed, (0)::bigint) AS lessons_completed,
        CASE
            WHEN (COALESCE(lp.lessons_total, (0)::bigint) = 0) THEN (0)::numeric
            ELSE round(((100.0 * (lp.lessons_completed)::numeric) / (lp.lessons_total)::numeric), 2)
        END AS completed_pct,
    public.chapter_exam_best_pct(k.id, s.id) AS avg_best_exam_pct,
    s.subject_id,
    s.title AS section_title,
    s."position" AS section_position,
    lp.last_activity_at,
    s.book
   FROM (((profiles k
     CROSS JOIN sections s)
     JOIN subjects su ON (((su.id = s.subject_id) AND su.published)))
     LEFT JOIN ( SELECT v.kid_id,
            u.unit_id,
            count(v.lesson_id) AS lessons_total,
            count(v.completed_at) AS lessons_completed,
            round(avg(v.best_exam_pct), 2) AS avg_best_exam_pct,
            max(v.last_activity_at) AS last_activity_at
           FROM (v_lesson_progress v
             CROSS JOIN LATERAL ( SELECT v.section_id AS unit_id
                UNION
                 SELECT pl.section_id AS unit_id
                   FROM lesson_placements pl
                  WHERE (pl.lesson_id = v.lesson_id)) u)
          WHERE lesson_completable(v.lesson_id)
          GROUP BY v.kid_id, u.unit_id) lp ON (((lp.kid_id = k.id) AND (lp.unit_id = s.id))))
  WHERE ((k.role = 'kid'::app_role) AND s.published);

create or replace view public.v_subject_progress with (security_invoker = true) as
SELECT k.id AS kid_id,
    su.id AS subject_id,
    su.slug AS subject_slug,
    su.title AS subject_title,
    su."position" AS subject_position,
    count(lp.lesson_id) AS lessons_total,
    count(lp.completed_at) AS lessons_completed,
        CASE
            WHEN (count(lp.lesson_id) = 0) THEN (0)::numeric
            ELSE round(((100.0 * (count(lp.completed_at))::numeric) / (count(lp.lesson_id))::numeric), 2)
        END AS completed_pct,
    ( SELECT round(avg(public.chapter_exam_best_pct(k.id, cs.id)), 2) AS round
           FROM sections cs
          WHERE ((cs.subject_id = su.id) AND cs.published)) AS avg_best_exam_pct,
    max(lp.last_activity_at) AS last_activity_at
   FROM ((profiles k
     CROSS JOIN subjects su)
     LEFT JOIN v_lesson_progress lp ON (((lp.kid_id = k.id) AND (lp.subject_id = su.id) AND lesson_completable(lp.lesson_id))))
  WHERE ((k.role = 'kid'::app_role) AND su.published AND (EXISTS ( SELECT 1
           FROM (lessons l
             JOIN sections s ON ((s.id = l.section_id)))
          WHERE ((s.subject_id = su.id) AND s.published AND (l.status = 'published'::lesson_status)))))
  GROUP BY k.id, su.id, su.slug, su.title, su."position";
comment on view public.v_subject_progress is
  'Per kid and published subject of any year that has a live lesson (W191): completable lessons, completed lessons, and the average of the kid''s best chapter exam percentages (W192). RLS of the caller applies.';

-- The clearing (once, before launch). Answers first: they hang on the attempts.
delete from public.attempt_answers;
delete from public.attempts;
delete from public.lesson_progress;
