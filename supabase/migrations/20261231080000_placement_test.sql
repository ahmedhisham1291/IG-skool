-- The placement test (docs/adr/0176): one quiz question from each chapter of a book, to find where a new
-- kid should begin. It is no exam: no attempt, no grade, no points, and it can be taken again.
create table public.placement_questions (
  kid_id uuid not null references public.profiles (id) on delete cascade,
  section_id uuid not null references public.sections (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  position smallint not null,
  marks integer not null,
  is_correct boolean,
  answered_at timestamptz,
  primary key (kid_id, section_id),
  unique (kid_id, question_id),
  check ((is_correct is null) = (answered_at is null))
);
create index placement_questions_section_idx on public.placement_questions (section_id);
create index placement_questions_question_idx on public.placement_questions (question_id);
create index placement_questions_lesson_idx on public.placement_questions (lesson_id);
comment on table public.placement_questions is
  'The questions of a kid''s latest placement test and how they were answered (docs/adr/0176). Functions only.';
alter table public.placement_questions enable row level security;
revoke all on public.placement_questions from anon, authenticated;
grant all on public.placement_questions to service_role;
create policy strong_session on public.placement_questions as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- Draws a new test of the book in place of the kid's older one. A question with a picture file is left
-- out: its link is renewed through an attempt, and there is none here.
create function public.draw_placement(p_kid uuid, p_book text)
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_drawn integer;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('placement:' || p_kid::text, 0));
  delete from public.placement_questions q where q.kid_id = p_kid;
  insert into public.placement_questions (kid_id, section_id, question_id, lesson_id, position, marks)
  with open_lessons as materialized (
    select l.id, l.section_id, s.position from public.sections s
    join public.lessons l on l.section_id = s.id and l.kind = 'lesson'
    where s.book = p_book and s.published
      and public.lesson_is_live(l.id) and (l.is_free or public.content_open_for(p_kid))
  ), one_each as (
    select distinct on (o.section_id) o.section_id, o.position, o.id as lesson_id, q.id as question_id, aq.marks
    from open_lessons o
    join public.assessments a on a.lesson_id = o.id and a.kind = 'quiz' and a.published
    join public.assessment_questions aq on aq.assessment_id = a.id
    join public.questions q on q.id = aq.question_id and q.image_path is null
    order by o.section_id, random()
  )
  select p_kid, e.section_id, e.question_id, e.lesson_id, row_number() over (order by e.position, e.section_id), e.marks
  from one_each e;
  get diagnostics v_drawn = row_count;
  return v_drawn;
end;
$$;
comment on function public.draw_placement(uuid, text) is
  'Draws a kid''s placement test, one question of each chapter of the book (docs/adr/0176). Service role only.';
revoke all on function public.draw_placement(uuid, text) from public, anon, authenticated;
grant execute on function public.draw_placement(uuid, text) to service_role;

-- The chapters of the latest test and what came out, for the kid.
create function public.my_placement()
returns table (section_id uuid, section_title text, section_position integer, book text, is_correct boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_kid uuid := public.assert_strong_user();
begin
  if public.current_app_role() is distinct from 'kid' then
    raise exception 'only a kid has a placement test' using errcode = '42501';
  end if;
  return query
    select s.id, s.title, s.position, s.book, q.is_correct
    from public.placement_questions q join public.sections s on s.id = q.section_id
    where q.kid_id = v_kid order by q.position;
end;
$$;
comment on function public.my_placement() is
  'The chapters of the signed-in kid''s placement test, right, wrong or not answered yet (docs/adr/0176).';
revoke all on function public.my_placement() from public, anon;
grant execute on function public.my_placement() to authenticated, service_role;
