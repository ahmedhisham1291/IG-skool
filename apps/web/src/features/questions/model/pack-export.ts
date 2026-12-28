// A lesson and its quiz and exam as a lesson pack (docs/LESSON_PACK.md). Questions get the refs
// q1, q2, ... in the order they first appear: quiz first, then exam.

import {
  FIGURE_FIELDS,
  LESSON_PACK_FORMAT,
  LESSON_PACK_VERSION,
  type LessonPackInput,
  type PackFigureFields,
  type QuestionType,
} from '@ig-skool/shared';

export interface ExportQuestion {
  id: string;
  type: QuestionType;
  stem_md: string;
  options: unknown;
  marks: number;
  calculator: boolean;
  tags: string[];
  answer_key: unknown;
  solution_md: string;
  /** The author's own form of its figures, as the pack had it (docs/adr/0135); null without one. */
  figure_source: unknown;
}

export interface ExportAssessment {
  kind: 'quiz' | 'exam';
  title: string;
  time_limit_s: number | null;
  max_attempts: number | null;
  /** In order. */
  /** `slot`: alternatives of one slot (docs/adr/0115); null or absent, a slot of its own. */
  items: Array<{ question: ExportQuestion; marks: number; slot?: number | null }>;
}

export interface ExportLesson {
  title: string;
  summary: string;
  notes_md: string;
  /** The bundled lab the lesson names (docs/adr/0034), or null. */
  lab_slug: string | null;
  /** A one-topic lesson, or a recap item (docs/adr/0112). */
  kind: 'lesson' | 'recap';
  /** The common mistakes as stored; a recap item has none. */
  mistakes: unknown;
  assessments: ExportAssessment[];
}

type PackMistakes = LessonPackInput['lesson']['mistakes'];
type PackQuestionInput = LessonPackInput['questions'][number];

/** The known fields of the author's form; anything else a row holds stays in the database. */
function figureFields(source: unknown): PackFigureFields {
  if (typeof source !== 'object' || source === null) return {};
  const known = Object.entries(source).filter(([key]) =>
    (FIGURE_FIELDS as readonly string[]).includes(key),
  );
  return Object.fromEntries(known);
}

function packQuestion(ref: string, q: ExportQuestion): PackQuestionInput {
  return {
    ref,
    type: q.type,
    stem_md: q.stem_md,
    ...(q.type === 'mcq' ? { options: q.options } : {}),
    answer_key: q.answer_key,
    solution_md: q.solution_md,
    marks: q.marks,
    calculator: q.calculator,
    tags: q.tags,
    ...figureFields(q.figure_source),
  } as PackQuestionInput;
}

export function buildLessonPack(lesson: ExportLesson): LessonPackInput {
  const refs = new Map<string, string>();
  const questions: PackQuestionInput[] = [];
  const byKind = (kind: 'quiz' | 'exam') => lesson.assessments.find((a) => a.kind === kind);
  const ordered = [byKind('quiz'), byKind('exam')].filter((a) => a !== undefined);

  for (const assessment of ordered) {
    for (const { question } of assessment.items) {
      if (refs.has(question.id)) continue;
      const ref = `q${refs.size + 1}`;
      refs.set(question.id, ref);
      questions.push(packQuestion(ref, question));
    }
  }

  const items = (a: ExportAssessment) =>
    a.items.map(({ question, marks, slot }) => ({
      ref: refs.get(question.id) ?? '',
      ...(marks !== question.marks ? { marks } : {}),
      ...(slot != null ? { slot } : {}),
    }));
  const quiz = byKind('quiz');
  const exam = byKind('exam');

  return {
    format: LESSON_PACK_FORMAT,
    version: LESSON_PACK_VERSION,
    lesson: {
      title: lesson.title,
      summary: lesson.summary,
      notes_md: lesson.notes_md,
      ...(lesson.lab_slug ? { lab_slug: lesson.lab_slug } : {}),
      kind: lesson.kind,
      ...(lesson.kind === 'lesson' ? { mistakes: lesson.mistakes as PackMistakes } : {}),
    },
    questions,
    ...(quiz && quiz.items.length > 0
      ? { quiz: { title: quiz.title, questions: items(quiz) } }
      : {}),
    ...(exam && exam.items.length > 0
      ? {
          exam: {
            title: exam.title,
            time_limit_s: exam.time_limit_s ?? undefined,
            max_attempts: exam.max_attempts ?? undefined,
            questions: items(exam),
          },
        }
      : {}),
  };
}

/** A file name for the download: the lesson title in lower case with hyphens. */
export function packFileName(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${slug || 'lesson'}.lesson-pack.json`;
}
