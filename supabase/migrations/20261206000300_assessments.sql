-- W02 questions, quizzes and exams, attempts and progress.

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  type public.question_type not null,
  stem_md text not null check (char_length(stem_md) between 1 and 10000),
  options jsonb,
  marks integer not null default 1 check (marks > 0),
  calculator boolean not null default true,
  tags text[] not null default '{}',
  image_path text,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint questions_mcq_options check (type <> 'mcq' or jsonb_typeof(options) = 'array')
);
comment on column public.questions.options is 'For mcq: [{"id": "a", "text_md": "..."}]. No answer data here.';
create index questions_tags_idx on public.questions using gin (tags);
create trigger questions_updated_at before update on public.questions
  for each row execute function public.set_updated_at();

create table public.question_keys (
  question_id uuid primary key references public.questions (id) on delete cascade,
  answer_key jsonb not null,
  solution_md text not null default '',
  updated_at timestamptz not null default now()
);
comment on table public.question_keys is 'Answer keys and worked solutions. Editors and admins only; functions mark with them.';
create trigger question_keys_updated_at before update on public.question_keys
  for each row execute function public.set_updated_at();

create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  kind public.assessment_kind not null,
  lesson_id uuid references public.lessons (id) on delete cascade,
  section_id uuid references public.sections (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  time_limit_s integer check (time_limit_s > 0),
  max_attempts integer check (max_attempts > 0),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint assessments_one_parent check (num_nonnulls(lesson_id, section_id) <= 1),
  constraint assessments_exam_limits check (kind = 'quiz' or (time_limit_s is not null and max_attempts is not null)),
  constraint assessments_quiz_unlimited check (kind = 'exam' or max_attempts is null)
);
comment on column public.assessments.max_attempts is 'Exams only; quizzes have unlimited tries (null).';
-- One quiz and one exam per lesson.
create unique index assessments_lesson_kind_idx on public.assessments (lesson_id, kind) where lesson_id is not null;
create index assessments_section_idx on public.assessments (section_id);
create trigger assessments_updated_at before update on public.assessments
  for each row execute function public.set_updated_at();

-- Exams default to 20 minutes and 2 attempts.
create function public.set_exam_defaults()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.kind = 'exam' then
    new.time_limit_s := coalesce(new.time_limit_s, 1200);
    new.max_attempts := coalesce(new.max_attempts, 2);
  end if;
  return new;
end;
$$;
create trigger assessments_exam_defaults before insert or update on public.assessments
  for each row execute function public.set_exam_defaults();

create table public.assessment_questions (
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete restrict,
  position integer not null default 0,
  marks integer not null check (marks > 0),
  primary key (assessment_id, question_id)
);
create index assessment_questions_question_idx on public.assessment_questions (question_id);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments (id) on delete restrict,
  kid_id uuid not null references public.profiles (id) on delete cascade,
  status public.attempt_status not null default 'in_progress',
  started_at timestamptz not null default now(),
  deadline_at timestamptz,
  submitted_at timestamptz,
  score numeric(8, 2) check (score >= 0),
  max_score numeric(8, 2) check (max_score >= 0),
  constraint attempts_score_le_max check (score is null or max_score is null or score <= max_score)
);
create index attempts_kid_idx on public.attempts (kid_id, assessment_id);
create index attempts_assessment_idx on public.attempts (assessment_id);
-- At most one open attempt per kid and assessment, so start-attempt is safe to repeat.
create unique index attempts_one_open_idx on public.attempts (assessment_id, kid_id) where status = 'in_progress';

create table public.attempt_answers (
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete restrict,
  answer jsonb not null,
  is_correct boolean,
  marks_awarded numeric(8, 2) check (marks_awarded >= 0),
  answered_at timestamptz not null default now(),
  primary key (attempt_id, question_id)
);
create index attempt_answers_question_idx on public.attempt_answers (question_id);

create table public.lesson_progress (
  kid_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  watched_s integer not null default 0 check (watched_s >= 0),
  watched_pct numeric(5, 2) not null default 0 check (watched_pct between 0 and 100),
  last_position_s integer not null default 0 check (last_position_s >= 0),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (kid_id, lesson_id)
);
create index lesson_progress_lesson_idx on public.lesson_progress (lesson_id);
create trigger lesson_progress_updated_at before update on public.lesson_progress
  for each row execute function public.set_updated_at();
