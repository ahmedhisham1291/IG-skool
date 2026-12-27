// Reads of the content tree for the panel's server components. RLS lets editors and admins
// read every row, drafts included. Throws an AppError when a read fails.

import 'server-only';
import { AppError, groupSlots } from '@ig-skool/shared';

import { getCurrentStaff } from '@/lib/access';
import { withdrawnOf } from '@/lib/data/withdrawn';
import { freePeriodOn } from '@/lib/free-period';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { countBooks } from '../model/books';
import { failureFrom } from '../model/result';
import type {
  LessonDetail,
  LessonSummary,
  SectionUnitTest,
  SectionWithLessons,
  SubjectSummary,
  SubjectTree,
  UnitRef,
} from '../model/types';
import { groupByBook } from '../model/units';
import { isComingSoon } from '../model/visibility';

function fail(error: { code?: string }): never {
  const failure = failureFrom(error);
  throw new AppError(
    failure === 'slug_taken' || failure === 'withdrawn' ? 'conflict' : failure,
    'Content read failed',
  );
}

const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;

/** The sections with the lessons that count: not a withdrawn one (docs/adr/0129). */
const counted = <L extends { withdrawn_on: string | null }, S extends { lessons: L[] }>(
  sections: S[],
) => sections.map((s) => ({ ...s, lessons: s.lessons.filter((l) => !l.withdrawn_on) }));

/** Every subject in order, with its books and how many sections and lessons it holds. */
export async function listSubjects(): Promise<SubjectSummary[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('subjects')
    .select(
      'id, slug, title, school_year, position, published, sections(title, book, position, lessons(id, withdrawn_on))',
    )
    .order('position')
    .order('created_at');
  if (error) fail(error);
  return data.map((s) => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    schoolYear: s.school_year,
    published: s.published,
    sectionCount: s.sections.length,
    lessonCount: counted(s.sections).reduce((sum, section) => sum + section.lessons.length, 0),
    books: countBooks(counted(s.sections)),
  }));
}

/** The section's end-of-unit test: its exam that belongs to no lesson (W66c). */
function unitTestOf(
  rows: {
    id: string;
    title: string;
    kind: string;
    lesson_id: string | null;
    published: boolean;
    withdrawn_reason: string | null;
    withdrawn_on: string | null;
    assessment_questions: {
      question_id: string;
      position: number;
      marks: number;
      slot: number | null;
    }[];
  }[],
): SectionUnitTest | null {
  const row = rows.find((a) => a.kind === 'exam' && a.lesson_id === null);
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    published: row.published,
    // One question per slot: what a kid gets in one attempt (docs/adr/0115).
    questionCount: groupSlots(row.assessment_questions.map((q) => ({ ...q, id: q.question_id })))
      .length,
    href: null,
    withdrawn: withdrawnOf(row),
  };
}

type Reader = Awaited<ReturnType<typeof createSupabaseServerClient>>;

/**
 * Of the sections whose exam is published, the ones whose exam kids and parents do not see yet.
 * Asked of the server's own rule, one short call each, so the rule is not repeated here (adr 0137).
 */
async function hiddenExams(supabase: Reader, sectionIds: string[]): Promise<Set<string>> {
  const answers = await Promise.all(
    sectionIds.map(async (id) => {
      const { data, error } = await supabase.rpc('section_exam_is_live', { p_section: id });
      if (error) fail(error);
      return data ? [] : [id];
    }),
  );
  return new Set(answers.flat());
}

/** One subject with its sections and their lessons in order, or null when it does not exist. */
export async function getSubjectTree(id: string): Promise<SubjectTree | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('subjects')
    .select(
      'id, slug, title, school_year, published, sections(id, title, book, position, published, lessons(id, title, position, status, is_free, updated_at, kind, withdrawn_reason, withdrawn_on, completable, missing_parts, lesson_videos(status), lesson_placements(section_id)), assessments(id, title, kind, lesson_id, published, withdrawn_reason, withdrawn_on, assessment_questions(question_id, position, marks, slot)))',
    )
    .eq('id', id)
    .maybeSingle();
  if (error) fail(error);
  if (!data) return null;

  // A book's units stay together; a lesson's other units come in the tree's order (adr 0108).
  const ordered = groupByBook([...data.sections].sort(byPosition));
  const units: UnitRef[] = ordered.map(({ id, title, book, published }) => ({
    id,
    title,
    book,
    published,
  }));
  const alsoIn = (placements: { section_id: string }[]): UnitRef[] =>
    units.filter((unit) => placements.some((p) => p.section_id === unit.id));

  const unitTests = new Map(ordered.map((s) => [s.id, unitTestOf(s.assessments)]));
  // In a hidden section or subject nothing is seen, and its own label says so.
  const examsHidden = await hiddenExams(
    supabase,
    ordered
      .filter((s) => data.published && s.published)
      .map((s) => s.id)
      .filter((id) => unitTests.get(id)?.published && !unitTests.get(id)?.withdrawn),
  );
  const withVisibility = (sectionId: string): SectionUnitTest | null => {
    const test = unitTests.get(sectionId);
    return test ? { ...test, hidden: examsHidden.has(sectionId) } : null;
  };

  const sections: SectionWithLessons[] = ordered.map((section) => ({
    id: section.id,
    title: section.title,
    book: section.book,
    published: section.published,
    lessons: [...section.lessons].sort(byPosition).map((lesson): LessonSummary => ({
      id: lesson.id,
      title: lesson.title,
      status: lesson.status,
      videoStatus: lesson.lesson_videos?.status ?? null,
      updatedAt: lesson.updated_at,
      alsoIn: alsoIn(lesson.lesson_placements),
      free: lesson.is_free,
      comingSoon: isComingSoon(lesson),
      hiddenFor: lesson.status === 'published' ? (lesson.missing_parts ?? []) : [],
      withdrawn: withdrawnOf(lesson),
    })),
    unitTest: withVisibility(section.id),
  }));
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    schoolYear: data.school_year,
    published: data.published,
    books: countBooks(counted(data.sections)),
    sections,
  };
}

/** Whether the Free and Pro labels count yet, and whether this caller may change them. */
export async function getLessonAccess(): Promise<{ openToAll: boolean; canChange: boolean }> {
  const [staff, supabase] = await Promise.all([getCurrentStaff(), createSupabaseServerClient()]);
  return { openToAll: await freePeriodOn(supabase), canChange: staff?.role === 'admin' };
}

/** One lesson with its place in the tree and its video, or null when it does not exist. */
export async function getLesson(id: string): Promise<LessonDetail | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('lessons')
    .select(
      'id, title, summary, notes_md, kind, lab_slug, status, is_free, withdrawn_reason, withdrawn_on, missing_parts, published_at, updated_at, sections(id, title, book, published, subjects(id, title, published)), lesson_placements(sections(id, title, book, position, published)), lesson_videos(status, duration_s)',
    )
    .eq('id', id)
    .maybeSingle();
  if (error) fail(error);
  if (!data) return null;

  const section = data.sections;
  const subject = section.subjects;
  const video = data.lesson_videos;
  return {
    id: data.id,
    title: data.title,
    summary: data.summary,
    notesMd: data.notes_md,
    kind: data.kind === 'recap' ? 'recap' : 'lesson',
    labSlug: data.lab_slug,
    status: data.status,
    free: data.is_free,
    missingParts: data.missing_parts ?? [],
    withdrawn: withdrawnOf(data),
    publishedAt: data.published_at,
    updatedAt: data.updated_at,
    parentsPublished: section.published && subject.published,
    section: { id: section.id, title: section.title, book: section.book },
    subject: { id: subject.id, title: subject.title },
    alsoIn: groupByBook(data.lesson_placements.map((p) => p.sections).sort(byPosition)).map(
      ({ id, title, book, published }) => ({ id, title, book, published }),
    ),
    video: video
      ? {
          status: video.status,
          durationS: video.duration_s === null ? null : Number(video.duration_s),
        }
      : null,
  };
}
