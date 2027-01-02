// The data the attempts and progress functions need (W11), as one small interface.
// `supabase_learning.ts` implements it with the service role; `testing/fake_learning.ts` in memory.
import type { AnswerInput, AttemptStatus } from '@ig-skool/shared';

export type AssessmentKind = 'quiz' | 'exam';

export interface Assessment {
  id: string;
  kind: AssessmentKind;
  lesson_id: string | null;
  section_id: string | null;
  title: string;
  time_limit_s: number | null;
  max_attempts: number | null;
  published: boolean;
}

/** A question of an assessment, with the marks it carries there. Holds no answer data. */
export interface AssessmentQuestion {
  question_id: string;
  position: number;
  marks: number;
  type: 'mcq' | 'numeric' | 'exact';
  stem_md: string;
  options: unknown;
  calculator: boolean;
  image_path: string | null;
  /** questions.figure as stored (adr 0135); read only through publicFigure(). */
  figure?: unknown;
  /** assessment_questions.slot: alternatives share a slot; null is a slot of its own (adr 0115). */
  slot: number | null;
}

/** A question without its place in an assessment. */
export type QuestionContent = Omit<AssessmentQuestion, 'position' | 'marks' | 'slot'>;

export interface QuestionKey {
  question_id: string;
  answer_key: unknown;
  solution_md: string;
  /** question_keys.solution_figure as stored (adr 0135); it goes only where solution_md goes. */
  solution_figure?: unknown;
}

export interface Attempt {
  id: string;
  assessment_id: string;
  kid_id: string;
  status: AttemptStatus;
  started_at: string;
  deadline_at: string | null;
  submitted_at: string | null;
  score: number | null;
  max_score: number | null;
  /**
   * The questions drawn for the attempt, in the order shown (attempts.question_ids, adr 0047 and
   * 0115). Null or absent: an attempt from before adr 0047, which shows every question.
   */
  question_ids?: string[] | null;
}

/** A new attempt, with the questions it starts with (attempts.question_ids, adr 0047). */
export type NewAttempt = Pick<
  Attempt,
  'assessment_id' | 'kid_id' | 'started_at' | 'deadline_at' | 'max_score'
> & { question_ids: string[] };

export interface StoredAnswer {
  attempt_id: string;
  question_id: string;
  answer: AnswerInput;
  is_correct: boolean | null;
  marks_awarded: number | null;
  feedback: string | null;
  answered_at: string;
}

export interface LessonVideo {
  duration_s: number | null;
  status: 'uploading' | 'ready' | 'errored';
}

export interface Progress {
  kid_id: string;
  lesson_id: string;
  watched_s: number;
  watched_pct: number;
  last_position_s: number;
  completed_at: string | null;
  updated_at: string;
}

export interface ProgressWrite {
  kid_id: string;
  lesson_id: string;
  watched_s?: number;
  watched_pct?: number;
  position_s?: number;
  completed_at?: string;
}

/** One save-progress: the parts watched, merged [start, end) seconds, and the position. */
export interface WatchWrite {
  kid_id: string;
  lesson_id: string;
  ranges: (readonly [number, number])[];
  position_s: number;
  /** Fastest playback the cap allows, and the seconds it may add beyond the elapsed time. */
  rate: number;
  slack_s: number;
}

export type WatchOutcome =
  { outcome: 'ok'; progress: Progress } | { outcome: 'forbidden' | 'no_video' };

/** open_mistakes() in SQL: a quiz question the kid last answered wrong (docs/adr/0160). */
export interface Mistake {
  question_id: string;
  lesson_id: string;
  /** The attempt it was missed in: its pictures are read through it. */
  attempt_id: string;
  marks: number;
  missed_at: string;
  practised_at: string | null;
  /** It was missed in an exam, a question of its own (docs/adr/0192). */
  in_exam: boolean;
  /** False while the lesson that teaches it is still coming soon. */
  lesson_open: boolean;
}

/** One of the five questions of a kid's daily challenge (docs/adr/0172). */
export interface DailyQuestion {
  question_id: string;
  lesson_id: string;
  attempt_id: string;
  marks: number;
  /** The day of the challenge, `2026-12-31`. */
  day: string;
  /** Null until it is answered. */
  is_correct: boolean | null;
}

/** A question of a kid's latest placement test (docs/adr/0176). */
export interface PlacementQuestion {
  question_id: string;
  lesson_id: string;
  marks: number;
  is_correct: boolean | null;
}

export interface LearningStore {
  /** Draws a new test of the book in place of the kid's older one. */
  drawPlacement(kidId: string, book: string): Promise<void>;
  /** The questions of the kid's latest test, in order. */
  listPlacement(kidId: string): Promise<PlacementQuestion[]>;
  /** Stores the answer; false when the question was answered meanwhile. */
  recordPlacement(kidId: string, questionId: string, right: boolean, at: Date): Promise<boolean>;
  /** Today's challenge, drawn at the first call of the day; empty with too few questions. */
  drawDaily(kidId: string): Promise<DailyQuestion[]>;
  /** The question while it waits for an answer in the kid's latest challenge that asked it. */
  openDaily(kidId: string, questionId: string): Promise<DailyQuestion | null>;
  /** Stores the answer; false when the question was answered meanwhile. */
  recordDaily(kidId: string, question: DailyQuestion, right: boolean, at: Date): Promise<boolean>;
  /** The kid's open mistakes, in no order. */
  listMistakes(kidId: string): Promise<Mistake[]>;
  /** Questions by id, outside any assessment. */
  getQuestions(questionIds: string[]): Promise<Map<string, QuestionContent>>;
  lessonTitles(lessonIds: string[]): Promise<Map<string, string>>;
  /** The lessons whose own chapter this is. */
  lessonIdsOfSection(sectionId: string): Promise<Set<string>>;
  /** Notes that help was read in this attempt: once in the quiz, or for the next practice answer. */
  recordHelp(attemptId: string, questionId: string, inPractice: boolean, at: Date): Promise<void>;
  /** Whether help was read for this try outside the quiz; asking takes the note away. */
  takePracticeHelp(attemptId: string, questionId: string): Promise<boolean>;
  /** Stores the latest practice answer of the kid to the question; right only without help. */
  recordPractice(kidId: string, questionId: string, isCorrect: boolean, at: Date): Promise<void>;
  getAssessment(id: string): Promise<Assessment | null>;
  /** The published quiz of a lesson, if any (completion, adr 0112). */
  getLessonQuiz(lessonId: string): Promise<Assessment | null>;
  /**
   * lessons.completable (lesson_completable() in SQL): the lesson has something to complete, and no
   * part missing while kids see complete lessons only (adr 0112, 0137). Never a recap item.
   */
  isCompletable(lessonId: string): Promise<boolean>;
  /** Every question of the assessment (the whole pool), in order of position. */
  listQuestions(assessmentId: string): Promise<AssessmentQuestion[]>;
  getKeys(questionIds: string[]): Promise<Map<string, QuestionKey>>;
  /** lessons_of_questions() in SQL: the lesson that teaches each question, where kids see it. */
  getQuestionLessons(questionIds: string[]): Promise<Map<string, { id: string; title: string }>>;
  /** Published exams other than `exceptId` that hold any of the questions, by question. */
  listSharingExams(
    questionIds: string[],
    exceptId: string,
  ): Promise<{ question_id: string; exam: Assessment }[]>;
  /**
   * questions_met() in SQL: the questions of the assessment that the kid met in another quiz or
   * exam, as the same row or a copy, with the last time in epoch milliseconds (adr 0191).
   */
  questionsMet(assessmentId: string, kidId: string): Promise<Map<string, number>>;
  /** can_access_lesson() in SQL. */
  canAccessLesson(userId: string, lessonId: string): Promise<boolean>;
  /** can_access_section() in SQL: a unit test (an exam of a section, W66c). */
  canAccessSection(userId: string, sectionId: string): Promise<boolean>;
  /**
   * can_finish_attempt() in SQL: the kid's own attempt at content they could open but for a part
   * its lesson or chapter still misses (adr 0137). True too while they can open it.
   */
  canFinishAttempt(userId: string, attemptId: string): Promise<boolean>;
  /** v_unit_test_progress.locked (W81): a lesson of the unit is not completed yet. No row: true. */
  unitTestLocked(kidId: string, assessmentId: string): Promise<boolean>;
  teachesKid(teacherId: string, kidId: string): Promise<boolean>;

  getAttempt(id: string): Promise<Attempt | null>;
  openAttempt(assessmentId: string, kidId: string): Promise<Attempt | null>;
  countAttempts(assessmentId: string, kidId: string): Promise<number>;
  /** Every attempt of one kid at one assessment, any status. */
  listAttempts(assessmentId: string, kidId: string): Promise<Attempt[]>;
  hasSubmittedAttempt(assessmentId: string, kidId: string): Promise<boolean>;
  /**
   * Null when another open attempt exists (the one-open-attempt index refused it). Throws `conflict`
   * when the exam's max_attempts are used up (check_exam_attempt_limit() in SQL, adr 0070).
   */
  insertAttempt(row: NewAttempt): Promise<Attempt | null>;
  listAnswers(attemptId: string): Promise<StoredAnswer[]>;
  /**
   * record_answers() in SQL, one round trip under the attempt's row lock: stores the answers only
   * while the attempt is open (an answer already stored for the question is kept), then runs
   * scoreAttempt() with `close` and `unmarkable`. A closed attempt is returned unchanged.
   */
  recordAnswers(
    id: string,
    rows: StoredAnswer[],
    close: { status: 'submitted' | 'expired'; at: string | null } | null,
    unmarkable?: string[],
  ): Promise<Attempt>;
  /**
   * score_attempt() in SQL: rescores an open attempt and, with `close`, closes it. With the start
   * set recorded, only questions the kid could answer count; `unmarkable` ones count in neither.
   */
  scoreAttempt(
    id: string,
    close: { status: 'submitted' | 'expired'; at: string | null } | null,
    unmarkable?: string[],
  ): Promise<Attempt>;
  /** save_exam_draft() in SQL: keeps the answers while the exam is open; false once it is not. */
  saveExamDraft(attemptId: string, answers: unknown[], at: string): Promise<boolean>;
  /** The answers kept last, as stored; null when there are none (adr 0204). */
  getExamDraft(attemptId: string): Promise<unknown>;

  getVideo(lessonId: string): Promise<LessonVideo | null>;
  getProgress(kidId: string, lessonId: string): Promise<Progress | null>;
  /** record_lesson_progress() in SQL: never lowers progress, sets completion once. */
  recordProgress(write: ProgressWrite): Promise<Progress>;
  /**
   * save_watch() in SQL, one round trip: checks access and the ready video, unions the ranges
   * with the stored coverage (capped by the elapsed time) and stores the position.
   */
  saveWatch(write: WatchWrite): Promise<WatchOutcome>;
  /**
   * Opens a kid's lesson_progress row with nothing watched when there is none (insert, on
   * conflict do nothing; an existing row is not touched). playback-token calls it, so the
   * allowance of save_watch() counts from the first playable token (docs/adr/0110).
   */
  openProgress(kidId: string, lessonId: string): Promise<void>;

  /** A lesson's notes; null when there is no such lesson. */
  getLessonNotes(lessonId: string): Promise<string | null>;
  /** Signed read links by path, for the files that exist; missing files are left out. */
  signImages(
    bucket: ImageBucket,
    paths: string[],
    expiresInS: number,
  ): Promise<Map<string, string>>;
}

export type ImageBucket = 'question-images' | 'lesson-images';
