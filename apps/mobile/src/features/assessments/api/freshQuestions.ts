// Which quizzes and exams draw new questions on each try (docs/adr/0115, D-25). Only the server
// knows: a kid reads no slots. fresh_question_assessments() answers the ids of the published
// assessments the caller may read whose every question has an alternative, so the phone says
// "New questions each try" there and nowhere else. Counted and read in pages (docs/adr/0079).
import { z } from 'zod';
import { db, readWholeList } from '@/lib/db';

const freshRow = z.object({ assessment_id: z.string() });

export async function fetchFreshQuestions(): Promise<string[]> {
  const rows = await readWholeList(freshRow, 'fresh questions', (from, to) =>
    db()
      .rpc('fresh_question_assessments', {}, { count: 'exact' })
      .order('assessment_id')
      .range(from, to),
  );
  return rows.map((r) => r.assessment_id);
}
