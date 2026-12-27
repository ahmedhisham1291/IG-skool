// Reads for the question pages. Server-only: they run in server components with the editor's
// session, and only the editor's own pages receive answer keys.

import 'server-only';
import { clientFigureSchema, type QuestionType } from '@ig-skool/shared';

import { readAllRows } from '@/lib/data/all-rows';
import { withdrawnOf } from '@/lib/data/withdrawn';
import { fromDbError } from '@/lib/results';
import { pathText } from '@/lib/utils';

import { poolSize, type AssessmentKind } from '../model/assessment-form';
import { PAGE_SIZE, likePattern, stemPreview, type QuestionFilters } from '../model/filters';
import { IMAGE_LINK_SECONDS } from '../model/image';
import type {
  AssessmentDetail,
  AssessmentListRow,
  QuestionDetail,
  QuestionListRow,
  QuestionPage,
  SectionOption,
} from '../model/types';
import { IMAGE_BUCKET, editorClient } from './client';

const LIST_COLUMNS = 'id, type, stem_md, tags, marks, created_at';

export async function listQuestions(filters: QuestionFilters): Promise<QuestionPage> {
  const supabase = await editorClient();
  const embed =
    filters.usage === 'used'
      ? 'assessment_questions!inner(assessment_id)'
      : 'assessment_questions(assessment_id)';
  let query = supabase
    .from('questions')
    .select(`${LIST_COLUMNS}, ${embed}`, { count: 'exact' })
    .order('created_at', { ascending: false })
    .order('id');
  if (filters.q) query = query.ilike('stem_md', likePattern(filters.q));
  if (filters.type) query = query.eq('type', filters.type);
  if (filters.tag) query = query.contains('tags', [filters.tag]);
  if (filters.usage === 'unused') query = query.is('assessment_questions', null);
  const from = (filters.page - 1) * PAGE_SIZE;
  const { data, error, count } = await query.range(from, from + PAGE_SIZE - 1);
  if (error) throw fromDbError('listQuestions', error);
  return {
    total: count ?? 0,
    rows: data.map((row): QuestionListRow => ({
      id: row.id,
      type: row.type,
      stem: stemPreview(row.stem_md),
      tags: row.tags,
      marks: row.marks,
      usedIn: row.assessment_questions.length,
    })),
  };
}

/** Bank search for the builder's picker: words in the stem, or an exact tag. */
export async function searchQuestions(text: string): Promise<QuestionListRow[]> {
  const supabase = await editorClient();
  let query = supabase
    .from('questions')
    .select(`${LIST_COLUMNS}, assessment_questions(assessment_id)`)
    .order('created_at', { ascending: false })
    .limit(20);
  const term = text.trim();
  if (term) {
    const tag = term.toLowerCase();
    query = /^[a-z0-9 -]+$/.test(tag)
      ? query.or(
          `stem_md.ilike.${JSON.stringify(likePattern(term))},tags.cs.{${JSON.stringify(tag)}}`,
        )
      : query.ilike('stem_md', likePattern(term));
  }
  const { data, error } = await query;
  if (error) throw fromDbError('searchQuestions', error);
  return data.map((row) => ({
    id: row.id,
    type: row.type,
    stem: stemPreview(row.stem_md),
    tags: row.tags,
    marks: row.marks,
    usedIn: row.assessment_questions.length,
  }));
}

/** A stored figure as the apps read it; null without one. */
const figureOf = (stored: unknown) =>
  stored === null || stored === undefined ? null : clientFigureSchema.parse(stored);

export async function getQuestion(id: string): Promise<QuestionDetail | null> {
  const supabase = await editorClient();
  const { data, error } = await supabase
    .from('questions')
    .select(
      'id, type, stem_md, options, marks, calculator, tags, image_path, figure, updated_at, question_keys(answer_key, solution_md, solution_figure), assessment_questions(assessment_id)',
    )
    .eq('id', id)
    .maybeSingle();
  if (error) throw fromDbError('getQuestion', error);
  if (!data) return null;
  let imageUrl: string | null = null;
  if (data.image_path) {
    const signed = await supabase.storage
      .from(IMAGE_BUCKET)
      .createSignedUrl(data.image_path, IMAGE_LINK_SECONDS);
    imageUrl = signed.data?.signedUrl ?? null;
  }
  return {
    id: data.id,
    type: data.type,
    stem_md: data.stem_md,
    options: data.options,
    marks: data.marks,
    calculator: data.calculator,
    tags: data.tags,
    answer_key: data.question_keys?.answer_key ?? null,
    solution_md: data.question_keys?.solution_md ?? '',
    imageUrl,
    hasImage: Boolean(data.image_path),
    figure: figureOf(data.figure),
    solutionFigure: figureOf(data.question_keys?.solution_figure),
    usedIn: data.assessment_questions.length,
    updatedAt: data.updated_at,
  };
}

export async function listAssessments(): Promise<AssessmentListRow[]> {
  const supabase = await editorClient();
  // Every assessment, newest first: the page lists them all (docs/adr/0056).
  const { data, error } = await readAllRows('listAssessments', (from, to) =>
    supabase
      .from('assessments')
      .select(
        'id, kind, title, published, lessons(title), sections(title, book), assessment_questions(question_id, position, marks, slot)',
        { count: 'exact' },
      )
      .order('updated_at', { ascending: false })
      .order('id')
      .range(from, to),
  );
  if (error) throw fromDbError('listAssessments', error);
  return data.map((row) => ({
    id: row.id,
    kind: row.kind,
    title: row.title,
    published: row.published,
    place: row.lessons
      ? { kind: 'lesson', title: row.lessons.title }
      : row.sections
        ? { kind: 'section', title: pathText(row.sections.book ?? '', row.sections.title) }
        : null,
    // Kids get one question per slot (docs/adr/0115).
    ...poolSize(
      row.assessment_questions.map((q) => ({
        id: q.question_id,
        position: q.position,
        marks: q.marks,
        slot: q.slot,
      })),
    ),
  }));
}

const ASSESSMENT_COLUMNS =
  'id, kind, title, lesson_id, section_id, time_limit_s, max_attempts, published, updated_at, withdrawn_reason, withdrawn_on, assessment_questions(position, marks, slot, questions(id, type, stem_md))';

export async function getAssessment(id: string): Promise<AssessmentDetail | null> {
  const supabase = await editorClient();
  const { data, error } = await supabase
    .from('assessments')
    .select(ASSESSMENT_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error) throw fromDbError('getAssessment', error);
  return data ? toDetail(data) : null;
}

/** A lesson's quiz or its exam (a lesson has at most one of each), or null. */
export async function getLessonAssessment(
  lessonId: string,
  kind: AssessmentKind,
): Promise<AssessmentDetail | null> {
  const supabase = await editorClient();
  const { data, error } = await supabase
    .from('assessments')
    .select(ASSESSMENT_COLUMNS)
    .eq('lesson_id', lessonId)
    .eq('kind', kind)
    .maybeSingle();
  if (error) throw fromDbError('getLessonAssessment', error);
  return data ? toDetail(data) : null;
}

/**
 * Whether a lesson still has an exam from before docs/adr/0112 (a one-topic lesson has none now),
 * for the lesson page to show it. When the read fails, true: the exam section shows its own error.
 */
export async function lessonHasExam(lessonId: string): Promise<boolean> {
  const supabase = await editorClient();
  const { data, error } = await supabase
    .from('assessments')
    .select('id')
    .eq('lesson_id', lessonId)
    .eq('kind', 'exam')
    .maybeSingle();
  return error ? true : data !== null;
}

interface AssessmentRow {
  id: string;
  kind: string;
  title: string;
  lesson_id: string | null;
  section_id: string | null;
  time_limit_s: number | null;
  max_attempts: number | null;
  published: boolean;
  updated_at: string;
  withdrawn_reason: string | null;
  withdrawn_on: string | null;
  assessment_questions: Array<{
    position: number;
    marks: number;
    slot: number | null;
    questions: { id: string; type: string; stem_md: string } | null;
  }>;
}

function toDetail(data: AssessmentRow): AssessmentDetail {
  const items = [...data.assessment_questions]
    .sort((a, b) => a.position - b.position)
    .flatMap((aq) =>
      aq.questions
        ? [
            {
              questionId: aq.questions.id,
              stem: stemPreview(aq.questions.stem_md),
              type: aq.questions.type as QuestionType,
              marks: String(aq.marks),
              slot: aq.slot,
            },
          ]
        : [],
    );
  return {
    id: data.id,
    values: {
      kind: data.kind as AssessmentKind,
      title: data.title,
      placement: data.lesson_id ? 'lesson' : data.section_id ? 'section' : 'none',
      lessonId: data.lesson_id ?? '',
      sectionId: data.section_id ?? '',
      // A quiz has no limits: they stay empty, so an exam made from it takes the admin's
      // defaults in the database (set_exam_defaults), the one source of defaults.
      timeLimitMin: data.time_limit_s === null ? '' : String(Math.round(data.time_limit_s / 60)),
      maxAttempts: data.max_attempts === null ? '' : String(data.max_attempts),
      published: data.published,
      items,
    },
    updatedAt: data.updated_at,
    withdrawn: withdrawnOf(data),
  };
}

/** Subjects, sections and lessons in order, for the pickers. */
export async function getContentTree(): Promise<SectionOption[]> {
  const supabase = await editorClient();
  const { data, error } = await supabase
    .from('subjects')
    .select('title, position, sections(id, title, book, position, lessons(id, title, position))')
    .order('position');
  if (error) throw fromDbError('getContentTree', error);
  const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;
  return data.flatMap((subject) =>
    [...subject.sections].sort(byPosition).map((section) => ({
      id: section.id,
      title: `${subject.title}: ${pathText(section.book ?? '', section.title)}`,
      lessons: [...section.lessons].sort(byPosition).map((l) => ({ id: l.id, title: l.title })),
    })),
  );
}
