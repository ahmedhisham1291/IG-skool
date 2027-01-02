// In-memory LearningStore for the Deno tests: a live lesson with a 600-second video, a quiz of
// two questions and an exam of three; a draft lesson with its own quiz; teacher teaches kid1.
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
  QuestionContent,
  QuestionKey,
  StoredAnswer,
  WatchOutcome,
  WatchWrite,
} from '../learning_ports.ts';
import { addCapped, AppError, coveredSeconds, type WatchRange } from '@ig-skool/shared';
import { IDS } from './fakes.ts';

export const LEARN = {
  lesson1: '50000000-0000-4000-8000-000000000001',
  lesson2: '50000000-0000-4000-8000-000000000002',
  quiz1: '50000000-0000-4000-8000-000000000011',
  exam1: '50000000-0000-4000-8000-000000000012',
  draftQuiz: '50000000-0000-4000-8000-000000000013',
  sectionQuiz: '50000000-0000-4000-8000-000000000014',
  hiddenExam: '50000000-0000-4000-8000-000000000015',
  /** A unit test (an exam of section1, W66c); its questions are set by the tests that use it. */
  unitTest: '50000000-0000-4000-8000-000000000016',
  /** A unit test of a section the kids may not open (another year, or not live). */
  closedUnitTest: '50000000-0000-4000-8000-000000000017',
  section1: '50000000-0000-4000-8000-000000000031',
  section2: '50000000-0000-4000-8000-000000000032',
  qMcq: '50000000-0000-4000-8000-000000000021',
  qNum: '50000000-0000-4000-8000-000000000022',
  qExact: '50000000-0000-4000-8000-000000000023',
  /** The pictures of qNum (in the quiz and the exam) and qExact (in the exam only). */
  imgNum: '5a000000-0000-4000-8000-000000000022.png',
  imgExact: '5a000000-0000-4000-8000-000000000023.jpg',
  /** A picture in lesson1's notes. */
  imgNote: '5b000000-0000-4000-8000-000000000001.webp',
} as const;

const OPTIONS = [
  { id: 'a', text_md: '$3$' },
  { id: 'b', text_md: '$4$' },
];

type FakeQuestion = Omit<AssessmentQuestion, 'position' | 'marks' | 'slot'>;

const QUESTIONS: Record<string, FakeQuestion> = {
  [LEARN.qMcq]: {
    question_id: LEARN.qMcq,
    type: 'mcq',
    stem_md: 'What is $2+2$?',
    options: OPTIONS,
    calculator: false,
    image_path: null,
  },
  [LEARN.qNum]: {
    question_id: LEARN.qNum,
    type: 'numeric',
    stem_md: 'Write $2/5$ as a decimal.',
    options: null,
    calculator: true,
    image_path: '5a000000-0000-4000-8000-000000000022.png',
  },
  [LEARN.qExact]: {
    question_id: LEARN.qExact,
    type: 'exact',
    stem_md: 'Area of a circle of radius 5, in terms of $\\pi$.',
    options: null,
    calculator: false,
    image_path: '5a000000-0000-4000-8000-000000000023.jpg',
  },
};

const KEYS: QuestionKey[] = [
  { question_id: LEARN.qMcq, answer_key: { correct: 'b' }, solution_md: '$2+2=4$' },
  {
    question_id: LEARN.qNum,
    answer_key: { value: 0.4 },
    solution_md: 'Divide the top by the bottom: $2 \\div 5 = 0.4$',
  },
  { question_id: LEARN.qExact, answer_key: { accepted: ['25pi'] }, solution_md: '$\\pi r^2$' },
];

function assessment(
  id: string,
  kind: 'quiz' | 'exam',
  lesson: string | null,
  extra: Partial<Assessment> = {},
): Assessment {
  return {
    id,
    kind,
    lesson_id: lesson,
    section_id: null,
    title: `${kind} ${id.slice(-2)}`,
    time_limit_s: kind === 'exam' ? 1200 : null,
    max_attempts: kind === 'exam' ? 2 : null,
    published: true,
    ...extra,
  };
}

let nextId = 0;
function newId(): string {
  nextId++;
  return `60000000-0000-4000-8000-${String(nextId).padStart(12, '0')}`;
}

export class FakeLearning implements LearningStore {
  assessments = new Map<string, Assessment>([
    [LEARN.quiz1, assessment(LEARN.quiz1, 'quiz', LEARN.lesson1)],
    [LEARN.exam1, assessment(LEARN.exam1, 'exam', LEARN.lesson1)],
    [LEARN.draftQuiz, assessment(LEARN.draftQuiz, 'quiz', LEARN.lesson2)],
    [LEARN.sectionQuiz, assessment(LEARN.sectionQuiz, 'quiz', null, { section_id: newId() })],
    [LEARN.hiddenExam, assessment(LEARN.hiddenExam, 'exam', LEARN.lesson1, { published: false })],
    [LEARN.unitTest, assessment(LEARN.unitTest, 'exam', null, { section_id: LEARN.section1 })],
    [
      LEARN.closedUnitTest,
      assessment(LEARN.closedUnitTest, 'exam', null, { section_id: LEARN.section2 }),
    ],
  ]);
  /** Questions a test adds to the three above, such as the alternatives of a pool (adr 0115). */
  extraQuestions = new Map<string, FakeQuestion>();
  links = new Map<
    string,
    { question_id: string; position: number; marks: number; slot?: number | null }[]
  >([
    [
      LEARN.quiz1,
      [
        { question_id: LEARN.qMcq, position: 1, marks: 1 },
        { question_id: LEARN.qNum, position: 2, marks: 2 },
      ],
    ],
    [
      LEARN.exam1,
      [
        { question_id: LEARN.qMcq, position: 1, marks: 1 },
        { question_id: LEARN.qNum, position: 2, marks: 2 },
        { question_id: LEARN.qExact, position: 3, marks: 3 },
      ],
    ],
    [LEARN.draftQuiz, [{ question_id: LEARN.qMcq, position: 1, marks: 1 }]],
    [LEARN.hiddenExam, [{ question_id: LEARN.qMcq, position: 1, marks: 1 }]],
  ]);
  keys = new Map(KEYS.map((k) => [k.question_id, k]));
  /** Lessons and sections can_access_lesson() and can_access_section() let kids into. */
  accessible = new Set<string>([LEARN.lesson1, LEARN.section1]);
  /** Published lessons and sections hidden from kids because a part is missing (adr 0137). */
  incomplete = new Set<string>();
  /** A lesson or section that kids could open loses a part. */
  hideIncomplete(id: string): void {
    this.accessible.delete(id);
    this.incomplete.add(id);
  }
  videos = new Map<string, LessonVideo>([
    [LEARN.lesson1, { duration_s: 600, status: 'ready' }],
    [LEARN.lesson2, { duration_s: 300, status: 'ready' }],
  ]);
  teaching = new Set<string>([`${IDS.teacher}:${IDS.kid1}`]);
  /** Unit tests still locked (W81), as `<kid>:<assessment>`: a lesson of the unit is not done. */
  lockedUnitTests = new Set<string>();
  /** Attempts pushed by a test without question_ids follow the rule from before adr 0047. */
  attempts: Attempt[] = [];
  answers: StoredAnswer[] = [];
  /** Runs once, just before answers are stored: lets a test land another call in that gap. */
  beforeStore: (() => Promise<unknown>) | null = null;
  progress = new Map<string, Progress>();
  /** save_watch(): the stored coverage per `<kid>:<lesson>`, and how often it was called. */
  coverage = new Map<string, WatchRange[]>();
  saveWatchCalls = 0;
  /** openProgress() fails while true, as a refused database write would. */
  openProgressFails = false;
  notes = new Map<string, string>([
    [LEARN.lesson1, `Look:\n![A triangle](lesson-image:${LEARN.imgNote})\nDone.`],
    [LEARN.lesson2, 'Draft notes.'],
  ]);
  /** Files in storage, as `<bucket>/<path>`. */
  files = new Set<string>([
    `question-images/${LEARN.imgNum}`,
    `question-images/${LEARN.imgExact}`,
    `lesson-images/${LEARN.lesson1}/${LEARN.imgNote}`,
  ]);
  /** Every signing asked for, to check the expiry asked. */
  signed: { bucket: ImageBucket; paths: string[]; expiresInS: number }[] = [];

  constructor(private readonly now: () => Date) {}

  /** practice_answers, by `<kid>:<question>`. */
  readonly practice = new Map<string, { is_correct: boolean; answered_at: string }>();
  /** open_mistakes(): the SQL itself is tested in supabase/tests/370_practice_mistakes.test.sql. */
  /** Questions missed in an exam, by kid; which ones they are is tested in the same file. */
  readonly examMistakes = new Map<string, Mistake[]>();
  async listMistakes(kidId: string): Promise<Mistake[]> {
    const latest = new Map<string, Mistake & { right: boolean }>();
    for (const a of this.answers) {
      const attempt = this.attempts.find((t) => t.id === a.attempt_id);
      const quiz = attempt && this.assessments.get(attempt.assessment_id);
      if (attempt?.kid_id !== kidId || quiz?.kind !== 'quiz' || !quiz.published || !quiz.lesson_id)
        continue;
      const link = this.links.get(quiz.id)?.find((l) => l.question_id === a.question_id);
      if (!link || (latest.get(a.question_id)?.missed_at ?? '') > a.answered_at) continue;
      latest.set(a.question_id, {
        question_id: a.question_id,
        lesson_id: quiz.lesson_id,
        attempt_id: a.attempt_id,
        marks: link.marks,
        missed_at: a.answered_at,
        practised_at: this.practice.get(`${kidId}:${a.question_id}`)?.answered_at ?? null,
        in_exam: false,
        lesson_open: true,
        right: a.is_correct === true && !this.help.has(`${attempt.id}:${a.question_id}:false`),
      });
    }
    const open: Mistake[] = (this.examMistakes.get(kidId) ?? []).filter(
      (m) => this.practice.get(`${kidId}:${m.question_id}`)?.is_correct !== true,
    );
    for (const { right, ...m } of latest.values()) {
      const p = this.practice.get(`${kidId}:${m.question_id}`);
      const fixed = p?.is_correct === true && p.answered_at >= m.missed_at;
      if (!right && !fixed && (await this.canAccessLesson(kidId, m.lesson_id))) open.push(m);
    }
    return open;
  }
  /** Today's challenge by kid; the choice itself is tested in 383_daily_challenge.test.sql. */
  readonly daily = new Map<string, DailyQuestion[]>();
  drawDaily(kidId: string) {
    return Promise.resolve((this.daily.get(kidId) ?? []).map((q) => ({ ...q })));
  }
  openDaily(kidId: string, questionId: string) {
    const open = this.daily
      .get(kidId)
      ?.find((q) => q.question_id === questionId && q.is_correct === null);
    return Promise.resolve(open ? { ...open } : null);
  }
  recordDaily(kidId: string, question: DailyQuestion, right: boolean) {
    const open = this.daily
      .get(kidId)
      ?.find((q) => q.question_id === question.question_id && q.is_correct === null);
    if (open) open.is_correct = right;
    return Promise.resolve(open !== undefined);
  }
  /** The latest placement test by kid, and what a new one of any book holds. */
  readonly placement = new Map<string, PlacementQuestion[]>();
  nextPlacement: PlacementQuestion[] = [];
  drawPlacement(kidId: string) {
    this.placement.set(
      kidId,
      this.nextPlacement.map((q) => ({ ...q })),
    );
    return Promise.resolve();
  }
  listPlacement(kidId: string) {
    return Promise.resolve((this.placement.get(kidId) ?? []).map((q) => ({ ...q })));
  }
  recordPlacement(kidId: string, questionId: string, right: boolean) {
    const open = this.placement
      .get(kidId)
      ?.find((q) => q.question_id === questionId && q.is_correct === null);
    if (open) open.is_correct = right;
    return Promise.resolve(open !== undefined);
  }
  getQuestions(ids: string[]) {
    const all = ids.map((id) => QUESTIONS[id] ?? this.extraQuestions.get(id));
    return Promise.resolve(
      new Map(all.flatMap((q) => (q ? [[q.question_id, q] as [string, QuestionContent]] : []))),
    );
  }
  lessonTitles(ids: string[]) {
    return Promise.resolve(new Map(ids.map((id) => [id, `Lesson ${id.slice(-2)}`])));
  }
  /** The lessons of each chapter. */
  readonly sectionLessons = new Map<string, Set<string>>([
    [LEARN.section1, new Set([LEARN.lesson1])],
    [LEARN.section2, new Set([LEARN.lesson2])],
  ]);
  lessonIdsOfSection(sectionId: string) {
    return Promise.resolve(this.sectionLessons.get(sectionId) ?? new Set<string>());
  }
  /** question_help, as `<attempt>:<question>:<in practice>`. */
  readonly help = new Set<string>();
  recordHelp(attemptId: string, questionId: string, inPractice: boolean) {
    this.help.add(`${attemptId}:${questionId}:${inPractice}`);
    return Promise.resolve();
  }
  takePracticeHelp(attemptId: string, questionId: string) {
    return Promise.resolve(this.help.delete(`${attemptId}:${questionId}:true`));
  }
  recordPractice(kidId: string, questionId: string, isCorrect: boolean, at: Date) {
    this.practice.set(`${kidId}:${questionId}`, {
      is_correct: isCorrect,
      answered_at: at.toISOString(),
    });
    return Promise.resolve();
  }

  getAssessment(id: string) {
    const a = this.assessments.get(id);
    return Promise.resolve(a ? { ...a } : null);
  }
  getLessonQuiz(lessonId: string) {
    const a = [...this.assessments.values()].find(
      (x) => x.lesson_id === lessonId && x.kind === 'quiz' && x.published,
    );
    return Promise.resolve(a ? { ...a } : null);
  }
  /** Lessons that are recap items (adr 0112). */
  readonly recaps = new Set<string>();
  async isCompletable(lessonId: string) {
    if (this.recaps.has(lessonId) || this.incomplete.has(lessonId)) return false;
    const video = this.videos.get(lessonId);
    const watchable = video?.status === 'ready' && (video.duration_s ?? 0) > 0;
    return watchable || (await this.getLessonQuiz(lessonId)) !== null;
  }
  listQuestions(assessmentId: string) {
    const rows = [...(this.links.get(assessmentId) ?? [])].sort((a, b) => a.position - b.position);
    return Promise.resolve(
      rows.map((r) => ({
        ...(QUESTIONS[r.question_id] ?? this.extraQuestions.get(r.question_id)!),
        ...r,
        slot: r.slot ?? null,
      })),
    );
  }
  listSharingExams(questionIds: string[], exceptId: string) {
    const wanted = new Set(questionIds);
    return Promise.resolve(
      [...this.links.entries()].flatMap(([id, rows]) => {
        const exam = this.assessments.get(id);
        if (id === exceptId || !exam || exam.kind !== 'exam' || !exam.published) return [];
        return rows
          .filter((r) => wanted.has(r.question_id))
          .map((r) => ({ question_id: r.question_id, exam: { ...exam } }));
      }),
    );
  }
  getKeys(questionIds: string[]) {
    return Promise.resolve(
      new Map(questionIds.flatMap((id) => (this.keys.has(id) ? [[id, this.keys.get(id)!]] : []))),
    );
  }
  /** The lesson that teaches a question, by question id. */
  questionLessons = new Map<string, { id: string; title: string }>();
  getQuestionLessons(questionIds: string[]) {
    return Promise.resolve(
      new Map([...this.questionLessons].filter(([id]) => questionIds.includes(id))),
    );
  }
  /** Questions a kid met outside an assessment: `kid:assessment` to question id and time. */
  readonly met = new Map<string, Map<string, number>>();
  questionsMet(assessmentId: string, kidId: string) {
    return Promise.resolve(new Map(this.met.get(`${kidId}:${assessmentId}`)));
  }
  canAccessLesson(_userId: string, lessonId: string) {
    return Promise.resolve(this.accessible.has(lessonId));
  }
  canAccessSection(_userId: string, sectionId: string) {
    return Promise.resolve(this.accessible.has(sectionId));
  }
  canFinishAttempt(userId: string, attemptId: string) {
    const attempt = this.attempts.find((a) => a.id === attemptId && a.kid_id === userId);
    const of = attempt && this.assessments.get(attempt.assessment_id);
    const id = of?.lesson_id ?? of?.section_id ?? '';
    return Promise.resolve(
      of?.published === true && (this.accessible.has(id) || this.incomplete.has(id)),
    );
  }
  unitTestLocked(kidId: string, assessmentId: string) {
    return Promise.resolve(this.lockedUnitTests.has(`${kidId}:${assessmentId}`));
  }
  teachesKid(teacherId: string, kidId: string) {
    return Promise.resolve(this.teaching.has(`${teacherId}:${kidId}`));
  }

  getAttempt(id: string) {
    const a = this.attempts.find((x) => x.id === id);
    return Promise.resolve(a ? { ...a } : null);
  }
  openAttempt(assessmentId: string, kidId: string) {
    const a = this.attempts.find(
      (x) => x.assessment_id === assessmentId && x.kid_id === kidId && x.status === 'in_progress',
    );
    return Promise.resolve(a ? { ...a } : null);
  }
  countAttempts(assessmentId: string, kidId: string) {
    return Promise.resolve(
      this.attempts.filter((x) => x.assessment_id === assessmentId && x.kid_id === kidId).length,
    );
  }
  listAttempts(assessmentId: string, kidId: string) {
    return Promise.resolve(
      this.attempts.filter((x) => x.assessment_id === assessmentId && x.kid_id === kidId),
    );
  }
  hasSubmittedAttempt(assessmentId: string, kidId: string) {
    return Promise.resolve(
      this.attempts.some(
        (x) => x.assessment_id === assessmentId && x.kid_id === kidId && x.status === 'submitted',
      ),
    );
  }
  insertAttempt(row: NewAttempt) {
    // Like the one-open-attempt index: checked and inserted in one step.
    const open = this.attempts.some(
      (x) =>
        x.assessment_id === row.assessment_id &&
        x.kid_id === row.kid_id &&
        x.status === 'in_progress',
    );
    if (open) return Promise.resolve(null);
    // Like check_exam_attempt_limit(): the limit holds at the insert.
    const of = this.assessments.get(row.assessment_id);
    const used = this.attempts.filter(
      (x) => x.assessment_id === row.assessment_id && x.kid_id === row.kid_id,
    ).length;
    if (of?.kind === 'exam' && used >= (of.max_attempts ?? 0))
      return Promise.reject(new AppError('conflict', 'No attempts left at this exam.'));
    const a: Attempt = {
      ...row,
      id: newId(),
      status: 'in_progress',
      submitted_at: null,
      score: null,
    };
    this.attempts.push(a);
    return Promise.resolve({ ...a });
  }
  listAnswers(attemptId: string) {
    return Promise.resolve(
      this.answers.filter((x) => x.attempt_id === attemptId).map((x) => ({ ...x })),
    );
  }
  /** Mirrors record_answers() in SQL (adr 0050): stores only while the attempt is open. */
  async recordAnswers(
    id: string,
    rows: StoredAnswer[],
    close: { status: 'submitted' | 'expired'; at: string | null } | null,
    unmarkable: string[] = [],
  ) {
    const hook = this.beforeStore;
    this.beforeStore = null;
    if (hook) await hook();
    if (this.attempts.find((x) => x.id === id)?.status === 'in_progress') {
      for (const r of rows) {
        const exists = this.answers.some(
          (x) => x.attempt_id === id && x.question_id === r.question_id,
        );
        if (!exists) this.answers.push({ ...r, attempt_id: id });
      }
    }
    return await this.scoreAttempt(id, close, unmarkable);
  }
  /** exam_drafts, by attempt (adr 0204). */
  drafts = new Map<string, unknown[]>();
  saveExamDraft(attemptId: string, answers: unknown[]) {
    const open = this.attempts.find((x) => x.id === attemptId)?.status === 'in_progress';
    if (open) this.drafts.set(attemptId, answers);
    return Promise.resolve(open);
  }
  getExamDraft(attemptId: string): Promise<unknown> {
    return Promise.resolve(this.drafts.get(attemptId) ?? null);
  }
  /** Mirrors score_attempt() in SQL (adr 0047). */
  scoreAttempt(
    id: string,
    close: { status: 'submitted' | 'expired'; at: string | null } | null,
    unmarkable: string[] = [],
  ) {
    const a = this.attempts.find((x) => x.id === id);
    if (!a) return Promise.reject(new Error('score_attempt: no such attempt'));
    if (a.status === 'in_progress') {
      const mine = this.answers.filter((x) => x.attempt_id === id);
      const startSet = a.question_ids;
      let counted = mine;
      if (startSet) {
        const voided = new Set(unmarkable);
        const answered = new Set(mine.map((x) => x.question_id));
        const current = (this.links.get(a.assessment_id) ?? []).filter(
          (l) =>
            !voided.has(l.question_id) &&
            (startSet.includes(l.question_id) || answered.has(l.question_id)),
        );
        a.max_score = current.reduce((s, l) => s + l.marks, 0);
        counted = mine.filter((x) => current.some((l) => l.question_id === x.question_id));
      }
      const sum = counted.reduce((s, x) => s + (x.marks_awarded ?? 0), 0);
      a.score = Math.min(sum, a.max_score ?? Infinity);
      if (close) {
        a.status = close.status;
        a.submitted_at = close.at;
        this.drafts.delete(id);
      }
    }
    return Promise.resolve({ ...a });
  }

  getVideo(lessonId: string) {
    const v = this.videos.get(lessonId);
    return Promise.resolve(v ? { ...v } : null);
  }
  getProgress(kidId: string, lessonId: string) {
    const p = this.progress.get(`${kidId}:${lessonId}`);
    return Promise.resolve(p ? { ...p } : null);
  }
  recordProgress(w: ProgressWrite) {
    const key = `${w.kid_id}:${w.lesson_id}`;
    const old = this.progress.get(key);
    const row: Progress = {
      kid_id: w.kid_id,
      lesson_id: w.lesson_id,
      watched_s: Math.max(old?.watched_s ?? 0, w.watched_s ?? 0),
      watched_pct: Math.max(old?.watched_pct ?? 0, w.watched_pct ?? 0),
      last_position_s: w.position_s ?? old?.last_position_s ?? 0,
      completed_at: old?.completed_at ?? w.completed_at ?? null,
      updated_at: this.now().toISOString(),
    };
    this.progress.set(key, row);
    return Promise.resolve({ ...row });
  }

  openProgress(kidId: string, lessonId: string): Promise<void> {
    if (this.openProgressFails) return Promise.reject(new Error('lesson_progress.open: refused'));
    const key = `${kidId}:${lessonId}`;
    if (!this.progress.has(key))
      this.progress.set(key, {
        kid_id: kidId,
        lesson_id: lessonId,
        watched_s: 0,
        watched_pct: 0,
        last_position_s: 0,
        completed_at: null,
        updated_at: this.now().toISOString(),
      });
    return Promise.resolve();
  }

  saveWatch(w: WatchWrite): Promise<WatchOutcome> {
    this.saveWatchCalls++;
    if (!this.accessible.has(w.lesson_id)) return Promise.resolve({ outcome: 'forbidden' });
    const video = this.videos.get(w.lesson_id);
    const duration = Math.ceil(video?.duration_s ?? 0);
    if (video?.status !== 'ready' || duration <= 0) return Promise.resolve({ outcome: 'no_video' });
    const key = `${w.kid_id}:${w.lesson_id}`;
    const old = this.progress.get(key);
    const elapsedS = old
      ? Math.max(0, (this.now().getTime() - Date.parse(old.updated_at)) / 1000)
      : 0;
    const incoming = w.ranges.map(
      ([a, b]) => [Math.min(a, duration), Math.min(b, duration)] as const,
    );
    const ranges = addCapped(
      this.coverage.get(key) ?? [],
      incoming,
      w.slack_s + Math.ceil(elapsedS * w.rate),
    );
    this.coverage.set(key, ranges);
    const covered = coveredSeconds(ranges);
    const row: Progress = {
      kid_id: w.kid_id,
      lesson_id: w.lesson_id,
      watched_s: Math.max(old?.watched_s ?? 0, covered),
      watched_pct: Math.max(
        old?.watched_pct ?? 0,
        Math.min(100, Math.floor((10_000 * covered) / duration) / 100),
      ),
      last_position_s: Math.min(Math.max(0, w.position_s), duration),
      completed_at: old?.completed_at ?? null,
      updated_at: this.now().toISOString(),
    };
    this.progress.set(key, row);
    return Promise.resolve({ outcome: 'ok', progress: { ...row } });
  }

  getLessonNotes(lessonId: string) {
    return Promise.resolve(this.notes.get(lessonId) ?? null);
  }
  signImages(bucket: ImageBucket, paths: string[], expiresInS: number) {
    this.signed.push({ bucket, paths, expiresInS });
    return Promise.resolve(
      new Map(
        paths
          .filter((p) => this.files.has(`${bucket}/${p}`))
          .map((p) => [p, `https://storage.test/${bucket}/${p}?expires=${expiresInS}`]),
      ),
    );
  }
}
