// The kid's course outline from the progress functions (docs/adr/0008): sections with their
// lessons, each lesson's state, and the one lesson the Continue card leads to. Pure.

import {
  type LessonPlacementRow,
  type LessonProgressRow,
  type SectionProgressRow,
  type SubjectProgressRow,
  type UnitTestProgressRow,
  bookNumber,
  booksOf,
  isComingSoonLesson,
  isImportantChapter,
  isImportantLesson,
  isTrackedLesson,
  isTrainingBook,
  chapterNumber,
  lessonGradePct,
  lessonsOfSection,
} from '@ig-skool/shared';
import { coverCounts, type RecapCover, recapOf } from './chapter';
import { type OutlineUnitTest, toUnitTest } from './unitTest';
import { bookKey } from '@/lib/openParts';
import { strings } from '@/strings';

export type LessonState = 'locked' | 'done' | 'in_progress' | 'not_started';

export interface OutlineLesson {
  id: string;
  title: string;
  sectionId: string;
  state: LessonState;
  /** 0 to 100. */
  watchedPct: number;
  lastPositionS: number;
  /** The lesson grade (`lessonGradePct`): the best quiz percentage; null until a quiz is done. */
  gradePct: number | null;
  bestQuizPct: number | null;
  quizAttemptsSubmitted: number;
  examAttemptsUsed: number;
  examMaxAttempts: number | null;
  completedAt: string | null;
  /** A one-topic lesson, or a recap item over several lessons (docs/adr/0112). */
  kind: 'lesson' | 'recap';
  /** The lesson's own lab, if the content names one. */
  labSlug: string | null;
  /** A lesson: the recap item that covers it; a recap item: null. */
  recapId: string | null;
  /** A recap item: how many lessons it covers; a lesson: 0. */
  coversCount: number;
  /**
   * A one-topic lesson with nothing to complete yet (docs/adr/0117): shown quietly as coming
   * soon, never counted and never the Continue card's target. False for a recap item.
   */
  comingSoon: boolean;
  /** Asked about most in the training exams' kind of test (docs/adr/0183). */
  important: boolean;
}

/** One lab of a chapter's lab list, with the title of its lesson. */
export interface ChapterLab {
  slug: string;
  title: string;
}

export interface OutlineSection {
  id: string;
  title: string;
  subjectId: string;
  /** The book the unit follows (W181); null: the subject's units have no book heading. */
  book: string | null;
  /** The chapter's number in its book. */
  number: number;
  /** Its stored position: the order of its book's chapters. */
  position: number;
  /** Which book of its subject the unit follows (`bookNumber`, docs/adr/0108). */
  bookNumber: number;
  /** Lessons with something to complete (the server's count); coming-soon ones are not in it. */
  lessonsTotal: number;
  lessonsCompleted: number;
  /** Every one-topic lesson the chapter shows, coming-soon ones included (docs/adr/0117). */
  lessonsPlanned: number;
  /** The chapter grade: the best chapter exam percentage; null before one counts. */
  avgGradePct: number | null;
  locked: boolean;
  lessons: OutlineLesson[];
  /** Every lab of the chapter in lesson order, also those of lessons still hidden (docs/adr/0157). */
  labs: ChapterLab[];
  /** A chapter such tests ask about most (docs/adr/0183). */
  important: boolean;
  /** The section's end-of-unit test, shown after its lessons; null when it has none. */
  unitTest: OutlineUnitTest | null;
}

export interface OutlineSubject {
  id: string;
  title: string;
  lessonsTotal: number;
  lessonsCompleted: number;
  avgGradePct: number | null;
  sections: OutlineSection[];
}

/** A book at the top of the Learn page (docs/adr/0118): its chapters, from every subject. */
export interface OutlineBook {
  /** The key its open or closed state is kept under (`bookKey` of its first chapter). */
  key: string;
  title: string;
  sections: OutlineSection[];
}

export interface ContinueTarget {
  lessonId: string;
  lessonTitle: string;
  /** Where the lesson is: "Level 8 · Chapter 1: Integers". */
  sectionTitle: string;
  /** `resume` picks up a started lesson; `start` opens the next new one. */
  mode: 'resume' | 'start';
  positionS: number;
  /** 0 to 1, for the arc. */
  progress: number;
}

export interface Outline {
  subjects: OutlineSubject[];
  /** What the top level shows: each book once, in order, and nothing else (docs/adr/0118). */
  books: OutlineBook[];
  /** The book of training exams: units with an exam and no lessons (docs/adr/0183); null: none. */
  training: OutlineBook | null;
  /** Null when every open lesson is done, or when no lesson is open. */
  next: ContinueTarget | null;
  /** The kid's year (docs/adr/0203); null when the answer does not say. */
  schoolYear: number | null;
  /** Every lesson is open; when false, `someOpen` tells whether any is. */
  open: boolean;
  someOpen: boolean;
  lessonCount: number;
}

export interface OutlineInput {
  subjects: SubjectProgressRow[];
  sections: SectionProgressRow[];
  lessons: LessonProgressRow[];
  /** Where lessons are also shown besides their home unit (W181); none when left out. */
  placements?: LessonPlacementRow[];
  /** Published unit tests of the kid's year (W66c); none when left out. */
  unitTests?: UnitTestProgressRow[];
  /** The free period or Pro: when false only the lessons in `free` are open, as on the server. */
  open: boolean;
  /** The lessons open to every kid (docs/adr/0127); read only when `open` is false. */
  free?: ReadonlySet<string>;
  /** The lab each lesson names, by lesson id (docs/adr/0112); a lesson not listed has none. */
  labs?: ReadonlyMap<string, string>;
  /**
   * The labs of each chapter in order (docs/adr/0157); left out by an answer kept from before it: the
   * labs of the lessons shown stand in.
   */
  chapterLabs?: readonly (ChapterLab & { sectionId: string })[];
  /** The kid's year; without it lessons follow in course order. */
  schoolYear?: number | null;
  /** Which recap item covers which lesson; none when left out. */
  covers?: readonly RecapCover[];
}

export function lessonState(row: LessonProgressRow, open: boolean): LessonState {
  if (!open) return 'locked';
  if (row.status === 'completed') return 'done';
  return row.status;
}

/** The chapter a lesson is shown in. */
interface Place {
  book: string | null;
  chapter: number;
}

interface Extras {
  /** The free period or Pro. */
  open: boolean;
  isOpen: (lessonId: string) => boolean;
  labs: ReadonlyMap<string, string>;
  recaps: ReadonlyMap<string, string>;
  counts: ReadonlyMap<string, number>;
  chapterLabs?: OutlineInput['chapterLabs'];
}

function toLesson(row: LessonProgressRow, x: Extras, place: Place): OutlineLesson {
  // The row says its kind and whether it is coming soon (docs/adr/0117); a row from a server
  // before those columns is a lesson that counts (`isComingSoonLesson`).
  const kind = row.kind ?? 'lesson';
  return {
    id: row.lesson_id,
    title: row.lesson_title,
    sectionId: row.section_id,
    state: lessonState(row, x.isOpen(row.lesson_id)),
    watchedPct: row.watched_pct,
    lastPositionS: row.last_position_s,
    gradePct: lessonGradePct(row),
    bestQuizPct: row.best_quiz_pct,
    quizAttemptsSubmitted: row.quiz_attempts_submitted,
    examAttemptsUsed: row.exam_attempts_used,
    examMaxAttempts: row.exam_max_attempts,
    completedAt: row.completed_at,
    kind,
    labSlug: x.labs.get(row.lesson_id) ?? null,
    comingSoon: isComingSoonLesson(row),
    important: kind === 'lesson' && isImportantLesson(place.book, place.chapter, row.lesson_title),
    recapId: kind === 'lesson' ? (x.recaps.get(row.lesson_id) ?? null) : null,
    coversCount: kind === 'recap' ? (x.counts.get(row.lesson_id) ?? 0) : 0,
  };
}

function inCourseOrder(a: LessonProgressRow, b: LessonProgressRow): number {
  return (
    a.subject_position - b.subject_position ||
    a.section_position - b.section_position ||
    a.lesson_position - b.lesson_position
  );
}

/** The year a book is for: 8 for "Level 8"; null when its name has no number. */
function bookYear(book: string): number | null {
  const number = /\d+/.exec(book)?.[0];
  return number === undefined ? null : Number(number);
}

/** The kid's own year first, then the years after it, then the earlier ones, the nearest first. */
export function inYearOrder<B extends { title: string }>(
  books: readonly B[],
  schoolYear: number | null | undefined,
): B[] {
  if (!schoolYear) return [...books];
  const away = ({ title }: B) => {
    const year = bookYear(title);
    if (year === null) return 200;
    return year >= schoolYear ? year - schoolYear : 100 + schoolYear - year;
  };
  return [...books].sort((a, b) => away(a) - away(b));
}

/**
 * The started lesson touched last, else the first new lesson of the kid's own year (docs/adr/0203),
 * in course order.
 */
export function pickNext(
  lessons: LessonProgressRow[],
  sectionTitles: ReadonlyMap<string, string>,
  isOpen: (lessonId: string) => boolean,
  /** The place of each chapter's book when the kid's year comes first; none: course order. */
  rank: ReadonlyMap<string, number> = new Map(),
): ContinueTarget | null {
  // A recap item is optional viewing and a coming-soon lesson has nothing to do yet: the
  // Continue card leads to lessons with something to complete only (docs/adr/0112, 0117).
  lessons = lessons.filter(
    (l) => isOpen(l.lesson_id) && isTrackedLesson(l) && sectionTitles.has(l.section_id),
  );
  const started = lessons
    .filter((l) => l.status === 'in_progress')
    .sort((a, b) => (b.last_activity_at ?? '').localeCompare(a.last_activity_at ?? ''));
  const resume = started[0];
  const byYear = (a: LessonProgressRow, b: LessonProgressRow) =>
    (rank.get(a.section_id) ?? 0) - (rank.get(b.section_id) ?? 0) || inCourseOrder(a, b);
  const row = resume ?? [...lessons].sort(byYear).find((l) => l.status === 'not_started');
  if (!row) return null;
  return {
    lessonId: row.lesson_id,
    lessonTitle: row.lesson_title,
    sectionTitle: sectionTitles.get(row.section_id) ?? '',
    mode: resume ? 'resume' : 'start',
    positionS: resume ? row.last_position_s : 0,
    progress: resume ? row.watched_pct / 100 : 0,
  };
}

export function buildOutline({
  subjects,
  sections,
  lessons,
  placements = [],
  unitTests = [],
  open,
  free = new Set(),
  labs = new Map(),
  chapterLabs,
  covers = [],
  schoolYear,
}: OutlineInput): Outline {
  const isOpen = (lessonId: string) => open || free.has(lessonId);
  const extras: Extras = {
    open,
    isOpen,
    labs,
    recaps: recapOf(covers),
    counts: coverCounts(covers),
    chapterLabs,
  };
  const ordered = [...lessons].sort(inCourseOrder);
  const tests = new Map(unitTests.map((t) => [t.section_id, t]));
  const outlineSubjects = [...subjects]
    .sort((a, b) => a.subject_position - b.subject_position)
    .map((subject) => ({
      id: subject.subject_id,
      title: subject.subject_title,
      lessonsTotal: subject.lessons_total,
      lessonsCompleted: subject.lessons_completed,
      avgGradePct: subject.avg_best_exam_pct,
      sections: sections
        .filter((s) => s.subject_id === subject.subject_id)
        .sort((a, b) => a.section_position - b.section_position)
        .map((s) => toSection(s, ordered, placements, tests, extras)),
    }))
    .filter((subject) => subject.sections.length > 0);
  const shelf = toBooks(outlineSubjects.flatMap((subject) => subject.sections));
  const books = shelf.filter((b) => !isTrainingBook(b.title));
  // A lesson whose chapter is in no book is not shown, so the Continue card never leads to it.
  const shown = new Map(books.flatMap((b) => b.sections.map((s) => [s.id, placeOf(b, s)])));
  const rank = new Map(
    inKidOrder(books, schoolYear, lessons).flatMap((b, i) =>
      b.sections.map((s) => [s.id, i] as const),
    ),
  );
  return {
    subjects: outlineSubjects,
    books,
    training: shelf.find((b) => isTrainingBook(b.title)) ?? null,
    next: pickNext(lessons, shown, isOpen, schoolYear ? rank : undefined),
    schoolYear: schoolYear ?? null,
    open,
    someOpen: lessons.some((l) => isOpen(l.lesson_id)),
    lessonCount: lessons.length,
  };
}

/**
 * The book the kid has chosen to work in: the one of both of their last two finished lessons. One
 * lesson says too little: the Start card used to lead every new kid to Level 7 (docs/adr/0203).
 */
function chosenBook(books: OutlineBook[], lessons: LessonProgressRow[]): OutlineBook | undefined {
  const [last, before] = lessons
    .filter((l) => l.completed_at !== null && isTrackedLesson(l))
    .sort((a, b) => (b.completed_at ?? '').localeCompare(a.completed_at ?? ''))
    .map((l) => books.find((b) => b.sections.some((s) => s.id === l.section_id)));
  return last === before ? last : undefined;
}

/** The book the kid works in, then the others by year. */
function inKidOrder(
  books: OutlineBook[],
  schoolYear: number | null | undefined,
  lessons: LessonProgressRow[],
): OutlineBook[] {
  const byYear = inYearOrder(books, schoolYear);
  const chosen = chosenBook(books, lessons);
  return chosen ? [chosen, ...byYear.filter((b) => b !== chosen)] : byYear;
}

/** The books of the outline: the shared rule (`booksOf`), on the chapters of every subject. */
function toBooks(sections: OutlineSection[]): OutlineBook[] {
  return booksOf(sections, (s) => ({ book: s.book, position: s.position, title: s.title })).map(
    ({ book, units }) => ({
      key: bookKey(units[0]?.subjectId ?? '', units[0]?.bookNumber ?? 0),
      title: book,
      sections: units,
    }),
  );
}

/** "Level 8 · Chapter 1: Integers": a chapter's place, for the Continue card. */
function placeOf(book: OutlineBook, section: OutlineSection): string {
  return strings.learn.chapterInBook(book.title, section.number, section.title);
}

function toSection(
  s: SectionProgressRow,
  ordered: LessonProgressRow[],
  placements: LessonPlacementRow[],
  tests: ReadonlyMap<string, UnitTestProgressRow>,
  extras: Extras,
): OutlineSection {
  const rows = lessonsOfSection(ordered, placements, s.section_id);
  const book = s.book ?? null;
  const number = chapterNumber(s.section_position);
  const lessons = rows.map((l) => toLesson(l, extras, { book, chapter: number }));
  // The chapter's exam asks about all of it, so one lesson that is not open closes it, as
  // can_access_section() does.
  const needed = rows.filter(isTrackedLesson);
  // A training exam has no lessons: it is open with the content (docs/adr/0183).
  const testOpen = isTrainingBook(book)
    ? extras.open
    : needed.length > 0 && needed.every((l) => extras.isOpen(l.lesson_id));
  return {
    id: s.section_id,
    title: s.section_title,
    subjectId: s.subject_id,
    book,
    number,
    position: s.section_position,
    bookNumber: bookNumber(s.section_position),
    lessonsTotal: s.lessons_total,
    lessonsCompleted: s.lessons_completed,
    lessonsPlanned: lessons.filter((l) => l.kind === 'lesson').length,
    avgGradePct: s.avg_best_exam_pct,
    locked: lessons.length > 0 && lessons.every((l) => l.state === 'locked'),
    lessons,
    labs: labsOf(s.section_id, lessons, extras.chapterLabs),
    important: isImportantChapter(book, number),
    unitTest: unitTestOf(tests, s.section_id, testOpen),
  };
}

function labsOf(
  sectionId: string,
  lessons: OutlineLesson[],
  all: OutlineInput['chapterLabs'],
): ChapterLab[] {
  if (all)
    return all.filter((l) => l.sectionId === sectionId).map(({ slug, title }) => ({ slug, title }));
  return lessons.flatMap((l) =>
    l.kind === 'lesson' && l.labSlug !== null ? [{ slug: l.labSlug, title: l.title }] : [],
  );
}

function unitTestOf(
  tests: ReadonlyMap<string, UnitTestProgressRow>,
  sectionId: string,
  open: boolean,
): OutlineUnitTest | null {
  const row = tests.get(sectionId);
  return row ? toUnitTest(row, open) : null;
}

export function findSection(outline: Outline, sectionId: string): OutlineSection | null {
  for (const subject of outline.subjects) {
    const found = subject.sections.find((s) => s.id === sectionId);
    if (found) return found;
  }
  return null;
}

/** A lesson that is not open for this kid; one the outline does not know is left to the server. */
export function lessonLocked(outline: Outline | undefined, lessonId: string): boolean {
  if (!outline || outline.open) return false;
  return findLesson(outline, lessonId)?.lesson.state === 'locked';
}

export function findLesson(
  outline: Outline,
  lessonId: string,
): { lesson: OutlineLesson; section: OutlineSection } | null {
  for (const subject of outline.subjects) {
    for (const section of subject.sections) {
      const lesson = section.lessons.find((l) => l.id === lessonId);
      if (lesson) return { lesson, section };
    }
  }
  return null;
}
