// kid_labs(), save_lab_progress() and the lab beside a quiz (docs/adr/0199).
import { LAB_RPC, kidLabRow, type KidLabRow, type LabProgress } from '@ig-skool/shared';
import { z } from 'zod';
import { db, dbError, parseResult } from '@/lib/db';

/** The labs a kid has begun, and how far they are. */
export async function fetchKidLabs(kidId: string): Promise<KidLabRow[]> {
  const result = await db().rpc(LAB_RPC.kidLabs, { p_kid: kidId });
  return parseResult(z.array(kidLabRow), result, 'kid labs');
}

export async function saveLab(slug: string, progress: LabProgress): Promise<void> {
  const { error } = await db().rpc(LAB_RPC.save, {
    p_slug: slug,
    p_done: progress.done,
    p_total: progress.total,
    ...(progress.tasks === undefined ? {} : { p_tasks: progress.tasks }),
  });
  if (error) throw dbError(error, 'lab progress');
}

const quizLab = z.object({ lessons: z.object({ lab_slug: z.string().nullable() }).nullable() });

/** The lab of the lesson a quiz belongs to, by its slug, or null. */
export async function fetchQuizLab(assessmentId: string): Promise<string | null> {
  const result = await db()
    .from('assessments')
    .select('lessons(lab_slug)')
    .eq('id', assessmentId)
    .maybeSingle();
  return parseResult(quizLab.nullable(), result, 'quiz lab')?.lessons?.lab_slug ?? null;
}
