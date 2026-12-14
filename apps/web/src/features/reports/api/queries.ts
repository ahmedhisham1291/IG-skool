// Reads of the reports pages, for admins only: usage through admin_usage_summary() and
// admin_section_usage(), the audit log through RLS (admins read it). Throws an AppError when a
// read fails.

import 'server-only';

import { staffClient } from '@/lib/data/staff-client';
import { fromDbError } from '@/lib/results';
import { AUDIT_PAGE_SIZE, areaFilter, dayRange, type AuditFilters } from '../model/audit-filters';
import type { AuditEntry, AuditPage, Usage } from '../model/types';

const num = (value: number | string | null): number | null =>
  value === null ? null : Number(value);

export async function getUsage(): Promise<Usage> {
  const { supabase } = await staffClient(['admin']);
  const [summary, sections, misses] = await Promise.all([
    supabase.rpc('admin_usage_summary'),
    supabase.rpc('admin_section_usage'),
    supabase.rpc('admin_question_misses', { p_limit: 20 }),
  ]);
  if (summary.error) throw fromDbError('reports: admin_usage_summary', summary.error);
  if (sections.error) throw fromDbError('reports: admin_section_usage', sections.error);
  if (misses.error) throw fromDbError('reports: admin_question_misses', misses.error);
  const s = summary.data?.[0];
  return {
    summary: {
      kidsTotal: Number(s?.kids_total ?? 0),
      active7d: Number(s?.active_7d ?? 0),
      active30d: Number(s?.active_30d ?? 0),
      lessonsCompleted: Number(s?.lessons_completed ?? 0),
      lessonsCompleted30d: Number(s?.lessons_completed_30d ?? 0),
      avgExamPct: num(s?.avg_exam_pct ?? null),
    },
    sections: (sections.data ?? []).map((row) => ({
      sectionId: row.section_id,
      subjectTitle: row.subject_title,
      sectionTitle: row.section_title,
      lessonsLive: Number(row.lessons_live),
      kidsStarted: Number(row.kids_started),
      lessonsCompleted: Number(row.lessons_completed),
      avgExamPct: num(row.avg_exam_pct),
    })),
    misses: (misses.data ?? []).map((row) => ({
      questionId: row.question_id,
      stemMd: row.stem_md,
      type: row.type,
      whereUsed: row.where_used,
      answers: Number(row.answers),
      wrong: Number(row.wrong),
      wrongPct: Number(row.wrong_pct),
    })),
  };
}

export async function listAudit(filters: AuditFilters): Promise<AuditPage> {
  const { supabase } = await staffClient(['admin']);
  let query = supabase
    .from('audit_log')
    .select('id, actor_id, action, entity, entity_id, data, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .order('id');
  if (filters.area) query = query.or(areaFilter(filters.area));
  if (filters.actor) query = query.eq('actor_id', filters.actor);
  if (filters.entity) query = query.eq('entity_id', filters.entity);
  const { gte, lt } = dayRange(filters.from, filters.to, filters.tz);
  if (gte) query = query.gte('created_at', gte);
  if (lt) query = query.lt('created_at', lt);
  const start = (filters.page - 1) * AUDIT_PAGE_SIZE;
  const { data, count, error } = await query.range(start, start + AUDIT_PAGE_SIZE - 1);
  if (error) throw fromDbError('reports: audit_log', error);

  const actorIds = [...new Set(data.map((r) => r.actor_id).filter((id) => id !== null))];
  const names = new Map<string, string>();
  if (actorIds.length > 0) {
    const { data: actors, error: actorsError } = await supabase
      .from('profiles')
      .select('id, display_name, username')
      .in('id', actorIds);
    if (actorsError) throw fromDbError('reports: audit actors', actorsError);
    for (const a of actors) names.set(a.id, a.display_name || a.username || '');
  }

  const rows: AuditEntry[] = data.map((r) => ({
    id: r.id,
    createdAt: r.created_at,
    actorId: r.actor_id,
    actorName: r.actor_id === null ? null : (names.get(r.actor_id) ?? ''),
    action: r.action,
    entity: r.entity,
    entityId: r.entity_id,
    data: r.data,
  }));
  return { rows, total: count ?? rows.length };
}

/** The name of one actor, for the filter line ("Changes made by Mona"). */
export async function actorName(id: string): Promise<string | null> {
  const { supabase } = await staffClient(['admin']);
  const { data } = await supabase
    .from('profiles')
    .select('display_name, username')
    .eq('id', id)
    .maybeSingle();
  return data ? data.display_name || data.username || null : null;
}
