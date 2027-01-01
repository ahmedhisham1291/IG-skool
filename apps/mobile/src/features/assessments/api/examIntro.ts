// What the exam start screen reads before an attempt exists: the exam row and the kid's own
// attempts at it. Row-level security returns only this kid's attempts.
import { AppError } from '@ig-skool/shared';
import { supabase } from '@/lib/supabase';
import { toExamIntro } from '../model/intro';
import type { ExamIntro } from '../model/types';

export async function fetchExamIntro(assessmentId: string): Promise<ExamIntro> {
  if (!supabase) throw new AppError('not_configured', 'supabase is not configured');
  const [assessment, attempts] = await Promise.all([
    supabase
      .from('assessments')
      .select('id, title, kind, time_limit_s, max_attempts')
      .eq('id', assessmentId)
      .maybeSingle(),
    supabase
      .from('attempts')
      .select('id, status, started_at, deadline_at, submitted_at, score, max_score')
      .eq('assessment_id', assessmentId)
      .order('started_at', { ascending: false })
      .limit(100),
  ]);
  if (assessment.error || attempts.error) throw new AppError('internal', 'exam intro read failed');
  if (!assessment.data || assessment.data.kind !== 'exam') throw new AppError('not_found');
  return toExamIntro(assessment.data, attempts.data ?? []);
}
