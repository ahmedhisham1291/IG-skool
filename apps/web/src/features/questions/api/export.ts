// A lesson as a lesson pack, for the download route. Editors and admins only.

import 'server-only';
import { AppError, type QuestionType } from '@ig-skool/shared';
import { z } from 'zod';

import { fromDbError } from '@/lib/results';
import { buildLessonPack, packFileName, type ExportAssessment } from '../model/pack-export';
import { editorClient } from './client';

export async function exportLessonPack(
  lessonId: string,
): Promise<{ fileName: string; body: string }> {
  if (!z.uuid().safeParse(lessonId).success) throw new AppError('not_found');
  const supabase = await editorClient();
  const { data, error } = await supabase
    .from('lessons')
    .select(
      `title, summary, notes_md, lab_slug, kind, mistakes,
       assessments(kind, title, time_limit_s, max_attempts,
         assessment_questions(position, marks, slot,
           questions(id, type, stem_md, options, marks, calculator, tags,
             question_keys(answer_key, solution_md, figure_source))))`,
    )
    .eq('id', lessonId)
    .maybeSingle();
  if (error) throw fromDbError('exportLessonPack', error);
  if (!data) throw new AppError('not_found');

  const assessments: ExportAssessment[] = data.assessments.map((a) => ({
    kind: a.kind,
    title: a.title,
    time_limit_s: a.time_limit_s,
    max_attempts: a.max_attempts,
    items: [...a.assessment_questions]
      .sort((x, y) => x.position - y.position)
      .flatMap((aq) =>
        aq.questions
          ? [
              {
                marks: aq.marks,
                slot: aq.slot,
                question: {
                  id: aq.questions.id,
                  type: aq.questions.type as QuestionType,
                  stem_md: aq.questions.stem_md,
                  options: aq.questions.options,
                  marks: aq.questions.marks,
                  calculator: aq.questions.calculator,
                  tags: aq.questions.tags,
                  answer_key: aq.questions.question_keys?.answer_key ?? null,
                  solution_md: aq.questions.question_keys?.solution_md ?? '',
                  figure_source: aq.questions.question_keys?.figure_source ?? null,
                },
              },
            ]
          : [],
      ),
  }));
  const pack = buildLessonPack({
    ...data,
    kind: data.kind === 'recap' ? 'recap' : 'lesson',
    assessments,
  });
  return { fileName: packFileName(data.title), body: `${JSON.stringify(pack, null, 2)}\n` };
}
