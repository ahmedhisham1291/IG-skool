// The real LearningStore on supabase-js with the service role.
import { AppError, readAllRows } from '@ig-skool/shared';
import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  ImageBucket,
  Assessment,
  AssessmentQuestion,
  Attempt,
  LearningStore,
  LessonVideo,
  DailyQuestion,
  Mistake,
  PlacementQuestion,
  NewAttempt,
  Progress,
  ProgressWrite,
  WatchOutcome,
  WatchWrite,
  QuestionContent,
  QuestionKey,
  StoredAnswer,
} from './learning_ports.ts';

const ASSESSMENT_COLUMNS =
  'id, kind, lesson_id, section_id, title, time_limit_s, max_attempts, published';
const ATTEMPT_COLUMNS =
  'id, assessment_id, kid_id, status, started_at, deadline_at, submitted_at, score, max_score, question_ids';
const ANSWER_COLUMNS =
  'attempt_id, question_id, answer, is_correct, marks_awarded, feedback, answered_at';
const PROGRESS_COLUMNS =
  'kid_id, lesson_id, watched_s, watched_pct, last_position_s, completed_at, updated_at';

type Result<T> = { data: T; error: { message: string; code?: string } | null };

function check<T>(result: Result<T>, what: string): T {
  if (result.error) throw new Error(`${what}: ${result.error.message}`);
  return result.data;
}

/** numeric columns arrive as numbers or strings; keep them numbers. */
function num(value: unknown): number | null {
  return value === null || value === undefined ? null : Number(value);
}

function toAttempt(row: Record<string, unknown>): Attempt {
  return {
    ...(row as unknown as Attempt),
    score: num(row.score),
    max_score: num(row.max_score),
  };
}

function toProgress(row: Record<string, unknown>): Progress {
  return {
    ...(row as unknown as Progress),
    watched_pct: Number(row.watched_pct),
  };
}

interface QuestionJoin {
  question_id: string;
  position: number;
  marks: number;
  slot: number | null;
  questions: Omit<AssessmentQuestion, 'question_id' | 'position' | 'marks' | 'slot'> | null;
}

export class SupabaseLearningStore implements LearningStore {
  constructor(private readonly db: SupabaseClient) {}

  async listMistakes(kidId: string): Promise<Mistake[]> {
    // A kid's mistakes have no bound: read in counted pages (docs/adr/0079).
    const res = await readAllRows('open_mistakes', (from, to) =>
      this.db
        .rpc('open_mistakes', { p_kid: kidId }, { count: 'exact' })
        .order('question_id')
        .range(from, to),
    );
    return (check(res, 'open_mistakes') ?? []) as Mistake[];
  }

  async getQuestions(questionIds: string[]): Promise<Map<string, QuestionContent>> {
    if (questionIds.length === 0) return new Map();
    const res = await this.db
      .from('questions')
      .select('question_id:id, type, stem_md, options, calculator, image_path, figure')
      .in('id', questionIds);
    const rows = (check(res, 'questions.select') ?? []) as unknown as QuestionContent[];
    return new Map(rows.map((q) => [q.question_id, q]));
  }

  async drawDaily(kidId: string): Promise<DailyQuestion[]> {
    const res = await this.db.rpc('draw_daily_questions', { p_kid: kidId });
    return (check(res, 'draw_daily_questions') ?? []) as DailyQuestion[];
  }
  async openDaily(kidId: string, questionId: string): Promise<DailyQuestion | null> {
    // A challenge begun before midnight can be finished after it.
    const res = await this.db
      .from('daily_questions')
      .select('question_id, lesson_id, attempt_id, marks, day, is_correct')
      .eq('kid_id', kidId)
      .eq('question_id', questionId)
      .is('is_correct', null)
      .gte('day', new Date(Date.now() - 36 * 3600 * 1000).toISOString().slice(0, 10))
      .order('day', { ascending: false })
      .limit(1)
      .maybeSingle();
    return check(res, 'daily_questions.select') as DailyQuestion | null;
  }
  async recordDaily(kidId: string, question: DailyQuestion, right: boolean, at: Date) {
    const res = await this.db
      .from('daily_questions')
      .update({ is_correct: right, answered_at: at.toISOString() })
      .eq('kid_id', kidId)
      .eq('day', question.day)
      .eq('question_id', question.question_id)
      .is('is_correct', null)
      .select('question_id');
    return ((check(res, 'daily_questions.update') ?? []) as unknown[]).length === 1;
  }
  async drawPlacement(kidId: string, book: string): Promise<void> {
    check(await this.db.rpc('draw_placement', { p_kid: kidId, p_book: book }), 'draw_placement');
  }
  async listPlacement(kidId: string): Promise<PlacementQuestion[]> {
    const res = await this.db
      .from('placement_questions')
      .select('question_id, lesson_id, marks, is_correct')
      .eq('kid_id', kidId)
      .order('position');
    return (check(res, 'placement_questions.select') ?? []) as PlacementQuestion[];
  }
  async recordPlacement(kidId: string, questionId: string, right: boolean, at: Date) {
    const res = await this.db
      .from('placement_questions')
      .update({ is_correct: right, answered_at: at.toISOString() })
      .eq('kid_id', kidId)
      .eq('question_id', questionId)
      .is('is_correct', null)
      .select('question_id');
    return ((check(res, 'placement_questions.update') ?? []) as unknown[]).length === 1;
  }
  async lessonTitles(lessonIds: string[]): Promise<Map<string, string>> {
    if (lessonIds.length === 0) return new Map();
    const res = await this.db.from('lessons').select('id, title').in('id', lessonIds);
    const rows = (check(res, 'lessons.titles') ?? []) as { id: string; title: string }[];
    return new Map(rows.map((l) => [l.id, l.title]));
  }

  async lessonIdsOfSection(sectionId: string): Promise<Set<string>> {
    const res = await this.db.from('lessons').select('id').eq('section_id', sectionId);
    const rows = (check(res, 'lessons.section') ?? []) as { id: string }[];
    return new Set(rows.map((l) => l.id));
  }

  async recordHelp(attemptId: string, questionId: string, inPractice: boolean, at: Date) {
    const res = await this.db.from('question_help').upsert({
      attempt_id: attemptId,
      question_id: questionId,
      in_practice: inPractice,
      asked_at: at.toISOString(),
    });
    check(res, 'question_help.upsert');
  }
  async takePracticeHelp(attemptId: string, questionId: string): Promise<boolean> {
    const res = await this.db
      .from('question_help')
      .delete()
      .eq('attempt_id', attemptId)
      .eq('question_id', questionId)
      .eq('in_practice', true)
      .select('question_id');
    return ((check(res, 'question_help.delete') ?? []) as unknown[]).length > 0;
  }

  async recordPractice(kidId: string, questionId: string, isCorrect: boolean, at: Date) {
    const res = await this.db.from('practice_answers').upsert({
      kid_id: kidId,
      question_id: questionId,
      is_correct: isCorrect,
      answered_at: at.toISOString(),
    });
    check(res, 'practice_answers.upsert');
  }

  async getAssessment(id: string): Promise<Assessment | null> {
    const res = await this.db
      .from('assessments')
      .select(ASSESSMENT_COLUMNS)
      .eq('id', id)
      .maybeSingle();
    return check(res, 'assessments.select') as Assessment | null;
  }

  async getLessonQuiz(lessonId: string): Promise<Assessment | null> {
    const res = await this.db
      .from('assessments')
      .select(ASSESSMENT_COLUMNS)
      .eq('lesson_id', lessonId)
      .eq('kind', 'quiz')
      .eq('published', true)
      .maybeSingle();
    return check(res, 'assessments.quiz') as Assessment | null;
  }

  async isCompletable(lessonId: string): Promise<boolean> {
    const res = await this.db
      .from('lessons')
      .select('completable')
      .eq('id', lessonId)
      .maybeSingle();
    const row = check(res, 'lessons.completable') as { completable: boolean | null } | null;
    return row?.completable === true;
  }

  async listSharingExams(
    questionIds: string[],
    exceptId: string,
  ): Promise<{ question_id: string; exam: Assessment }[]> {
    if (questionIds.length === 0) return [];
    // Not bounded by the schema (a question may sit in any number of exams), and a cut list would
    // show keys an unfinished exam still hides: read in counted pages (docs/adr/0079).
    const res = await readAllRows('assessment_questions.sharing', (from, to) =>
      this.db
        .from('assessment_questions')
        .select(`question_id, assessments!inner (${ASSESSMENT_COLUMNS})`, { count: 'exact' })
        .in('question_id', questionIds)
        .neq('assessment_id', exceptId)
        .eq('assessments.kind', 'exam')
        .eq('assessments.published', true)
        .order('question_id')
        .order('assessment_id')
        .range(from, to),
    );
    const rows = (check(res, 'assessment_questions.sharing') ?? []) as unknown as {
      question_id: string;
      assessments: Assessment | null;
    }[];
    return rows.flatMap((r) =>
      r.assessments ? [{ question_id: r.question_id, exam: r.assessments }] : [],
    );
  }

  async listQuestions(assessmentId: string): Promise<AssessmentQuestion[]> {
    const res = await this.db
      .from('assessment_questions')
      .select(
        'question_id, position, marks, slot, questions (type, stem_md, options, calculator, image_path, figure)',
      )
      .eq('assessment_id', assessmentId)
      .order('position', { ascending: true })
      .order('question_id', { ascending: true });
    const rows = (check(res, 'assessment_questions.select') ?? []) as unknown as QuestionJoin[];
    return rows.flatMap((r) =>
      r.questions
        ? [
            {
              question_id: r.question_id,
              position: r.position,
              marks: r.marks,
              slot: r.slot,
              ...r.questions,
            },
          ]
        : [],
    );
  }

  async getKeys(questionIds: string[]): Promise<Map<string, QuestionKey>> {
    if (questionIds.length === 0) return new Map();
    const res = await this.db
      .from('question_keys')
      .select('question_id, answer_key, solution_md, solution_figure')
      .in('question_id', questionIds);
    const rows = (check(res, 'question_keys.select') ?? []) as QuestionKey[];
    return new Map(rows.map((k) => [k.question_id, k]));
  }

  async getQuestionLessons(
    questionIds: string[],
  ): Promise<Map<string, { id: string; title: string }>> {
    if (questionIds.length === 0) return new Map();
    const res = await this.db.rpc('lessons_of_questions', { p_questions: questionIds });
    const rows = (check(res, 'lessons_of_questions') ?? []) as {
      question_id: string;
      lesson_id: string;
      title: string;
    }[];
    return new Map(rows.map((r) => [r.question_id, { id: r.lesson_id, title: r.title }]));
  }

  async questionsMet(assessmentId: string, kidId: string): Promise<Map<string, number>> {
    const res = await this.db.rpc('questions_met', { p_assessment: assessmentId, p_kid: kidId });
    const rows = (check(res, 'questions_met') ?? []) as { question_id: string; met_at: string }[];
    return new Map(rows.map((r) => [r.question_id, Date.parse(r.met_at)]));
  }

  async canAccessLesson(userId: string, lessonId: string): Promise<boolean> {
    const res = await this.db.rpc('can_access_lesson', { user: userId, lesson: lessonId });
    return check(res, 'can_access_lesson') === true;
  }

  async canAccessSection(userId: string, sectionId: string): Promise<boolean> {
    const res = await this.db.rpc('can_access_section', { user: userId, section: sectionId });
    return check(res, 'can_access_section') === true;
  }

  async canFinishAttempt(userId: string, attemptId: string): Promise<boolean> {
    const res = await this.db.rpc('can_finish_attempt', { user: userId, attempt: attemptId });
    return check(res, 'can_finish_attempt') === true;
  }

  async unitTestLocked(kidId: string, assessmentId: string): Promise<boolean> {
    const res = await this.db
      .from('v_unit_test_progress')
      .select('locked')
      .eq('kid_id', kidId)
      .eq('assessment_id', assessmentId)
      .maybeSingle();
    return check(res, 'v_unit_test_progress.select')?.locked !== false;
  }

  async teachesKid(teacherId: string, kidId: string): Promise<boolean> {
    const res = await this.db
      .from('class_members')
      .select('class_id, classes!inner (teacher_id)')
      .eq('kid_id', kidId)
      .eq('classes.teacher_id', teacherId)
      .limit(1);
    return (check(res, 'class_members.teacher') ?? []).length > 0;
  }

  async getAttempt(id: string): Promise<Attempt | null> {
    const res = await this.db.from('attempts').select(ATTEMPT_COLUMNS).eq('id', id).maybeSingle();
    const row = check(res, 'attempts.select');
    return row ? toAttempt(row) : null;
  }

  async openAttempt(assessmentId: string, kidId: string): Promise<Attempt | null> {
    const res = await this.db
      .from('attempts')
      .select(ATTEMPT_COLUMNS)
      .eq('assessment_id', assessmentId)
      .eq('kid_id', kidId)
      .eq('status', 'in_progress')
      .maybeSingle();
    const row = check(res, 'attempts.open');
    return row ? toAttempt(row) : null;
  }

  async countAttempts(assessmentId: string, kidId: string): Promise<number> {
    const res = await this.db
      .from('attempts')
      .select('id', { count: 'exact', head: true })
      .eq('assessment_id', assessmentId)
      .eq('kid_id', kidId);
    if (res.error) throw new Error(`attempts.count: ${res.error.message}`);
    return res.count ?? 0;
  }

  async listAttempts(assessmentId: string, kidId: string): Promise<Attempt[]> {
    // A quiz has unlimited tries: past max_rows an unpaged read would drop some, and the draw of
    // the next try would forget when their questions were seen. Read in counted pages.
    const res = await readAllRows('attempts.list', (from, to) =>
      this.db
        .from('attempts')
        .select(ATTEMPT_COLUMNS, { count: 'exact' })
        .eq('assessment_id', assessmentId)
        .eq('kid_id', kidId)
        .order('started_at')
        .order('id')
        .range(from, to),
    );
    return ((check(res, 'attempts.list') ?? []) as Record<string, unknown>[]).map(toAttempt);
  }

  async hasSubmittedAttempt(assessmentId: string, kidId: string): Promise<boolean> {
    const res = await this.db
      .from('attempts')
      .select('id')
      .eq('assessment_id', assessmentId)
      .eq('kid_id', kidId)
      .eq('status', 'submitted')
      .limit(1);
    return (check(res, 'attempts.submitted') ?? []).length > 0;
  }

  async insertAttempt(row: NewAttempt): Promise<Attempt | null> {
    const res = await this.db.from('attempts').insert(row).select(ATTEMPT_COLUMNS).single();
    if (res.error?.code === '23505') return null;
    // check_exam_attempt_limit(): a start timed against this one took the last attempt (adr 0070).
    if (res.error?.code === 'IG006')
      throw new AppError('conflict', 'No attempts left at this exam.');
    return toAttempt(check(res, 'attempts.insert') as Record<string, unknown>);
  }

  async listAnswers(attemptId: string): Promise<StoredAnswer[]> {
    const res = await this.db
      .from('attempt_answers')
      .select(ANSWER_COLUMNS)
      .eq('attempt_id', attemptId);
    const rows = (check(res, 'attempt_answers.select') ?? []) as Record<string, unknown>[];
    return rows.map((r) => ({
      ...(r as unknown as StoredAnswer),
      marks_awarded: num(r.marks_awarded),
    }));
  }

  async recordAnswers(
    id: string,
    rows: StoredAnswer[],
    close: { status: 'submitted' | 'expired'; at: string | null } | null,
    unmarkable: string[] = [],
  ): Promise<Attempt> {
    const res = await this.db.rpc('record_answers', {
      p_attempt: id,
      p_answers: rows,
      p_close: close?.status ?? null,
      p_at: close?.at ?? null,
      p_void: unmarkable,
    });
    const row = check(res, 'record_answers') as Record<string, unknown> | null;
    if (!row?.id) throw new Error('record_answers: no such attempt');
    return toAttempt(row);
  }

  async scoreAttempt(
    id: string,
    close: { status: 'submitted' | 'expired'; at: string | null } | null,
    unmarkable: string[] = [],
  ): Promise<Attempt> {
    const res = await this.db.rpc('score_attempt', {
      p_attempt: id,
      p_close: close?.status ?? null,
      p_at: close?.at ?? null,
      p_void: unmarkable,
    });
    const row = check(res, 'score_attempt') as Record<string, unknown> | null;
    if (!row?.id) throw new Error('score_attempt: no such attempt');
    return toAttempt(row);
  }

  async saveExamDraft(attemptId: string, answers: unknown[], at: string): Promise<boolean> {
    const res = await this.db.rpc('save_exam_draft', {
      p_attempt: attemptId,
      p_answers: answers,
      p_at: at,
    });
    return check(res, 'save_exam_draft') === true;
  }

  async getExamDraft(attemptId: string): Promise<unknown> {
    const res = await this.db
      .from('exam_drafts')
      .select('answers')
      .eq('attempt_id', attemptId)
      .maybeSingle();
    return (check(res, 'exam_drafts.select') as { answers: unknown } | null)?.answers ?? null;
  }

  async getVideo(lessonId: string): Promise<LessonVideo | null> {
    const res = await this.db
      .from('lesson_videos')
      .select('duration_s, status')
      .eq('lesson_id', lessonId)
      .maybeSingle();
    const row = check(res, 'lesson_videos.select') as Record<string, unknown> | null;
    return row
      ? { status: row.status as LessonVideo['status'], duration_s: num(row.duration_s) }
      : null;
  }

  async getProgress(kidId: string, lessonId: string): Promise<Progress | null> {
    const res = await this.db
      .from('lesson_progress')
      .select(PROGRESS_COLUMNS)
      .eq('kid_id', kidId)
      .eq('lesson_id', lessonId)
      .maybeSingle();
    const row = check(res, 'lesson_progress.select');
    return row ? toProgress(row) : null;
  }

  async recordProgress(write: ProgressWrite): Promise<Progress> {
    const res = await this.db.rpc('record_lesson_progress', {
      p_kid: write.kid_id,
      p_lesson: write.lesson_id,
      p_watched_s: write.watched_s ?? null,
      p_watched_pct: write.watched_pct ?? null,
      p_position_s: write.position_s ?? null,
      p_completed_at: write.completed_at ?? null,
    });
    return toProgress(check(res, 'record_lesson_progress') as Record<string, unknown>);
  }

  async saveWatch(w: WatchWrite): Promise<WatchOutcome> {
    const res = await this.db.rpc('save_watch', {
      p_kid: w.kid_id,
      p_lesson: w.lesson_id,
      p_ranges: w.ranges.map(([a, b]) => [a, b]),
      p_position_s: w.position_s,
      p_rate: w.rate,
      p_slack_s: w.slack_s,
    });
    const answer = check(res, 'save_watch') as { outcome?: unknown; progress?: unknown } | null;
    if (answer?.outcome === 'forbidden' || answer?.outcome === 'no_video')
      return { outcome: answer.outcome };
    if (answer?.outcome !== 'ok' || !answer.progress) throw new Error('save_watch: no answer');
    return { outcome: 'ok', progress: toProgress(answer.progress as Record<string, unknown>) };
  }

  async openProgress(kidId: string, lessonId: string): Promise<void> {
    const res = await this.db
      .from('lesson_progress')
      .upsert(
        { kid_id: kidId, lesson_id: lessonId },
        { onConflict: 'kid_id,lesson_id', ignoreDuplicates: true },
      );
    check(res, 'lesson_progress.open');
  }

  async getLessonNotes(lessonId: string): Promise<string | null> {
    const res = await this.db.from('lessons').select('notes_md').eq('id', lessonId).maybeSingle();
    const row = check(res, 'lessons.notes') as { notes_md: string | null } | null;
    return row ? (row.notes_md ?? '') : null;
  }

  async signImages(
    bucket: ImageBucket,
    paths: string[],
    expiresInS: number,
  ): Promise<Map<string, string>> {
    if (paths.length === 0) return new Map();
    const res = await this.db.storage.from(bucket).createSignedUrls(paths, expiresInS);
    if (res.error) throw new Error(`${bucket}.sign: failed`);
    return new Map(
      (res.data ?? []).flatMap((r) =>
        r.path && r.signedUrl && !r.error ? [[r.path, r.signedUrl] as const] : [],
      ),
    );
  }
}
