// Reads of the admins' attachments page, with the admin's own session: RLS lets admins read
// every attachment, lesson, class and profile. Names come from profiles (a kid's first name and
// username, staff display names).

import 'server-only';
import { attachmentSchema, ATTACHMENT_COLUMNS } from '@ig-skool/shared';
import { z } from 'zod';

import { canReach, getCurrentStaff } from '@/lib/access';
import { staffClient } from '@/lib/data/staff-client';
import { fromDbError } from '@/lib/results';
import { pathText } from '@/lib/utils';
import {
  ADMIN_ATTACHMENTS_LIMIT,
  ADMIN_ATTACHMENTS_PATH,
  type AdminAttachmentRow,
  type AdminAttachmentsPage,
  type AdminFilters,
  type Option,
} from '../model/admin';

const rowSchema = attachmentSchema.extend({
  lessons: z.object({ title: z.string(), sections: z.object({ title: z.string() }) }).nullable(),
  classes: z.object({ name: z.string() }).nullable(),
});

/**
 * Whether the signed-in staff member may open the admins' attachments area. The lesson page shows
 * its Files section on the same rule; the server refuses everyone else either way.
 */
export async function canManageAllAttachments(): Promise<boolean> {
  const staff = await getCurrentStaff();
  return staff !== null && canReach(staff.role, ADMIN_ATTACHMENTS_PATH);
}

function personName(p: { display_name: string | null; username: string | null }): string {
  return p.display_name || p.username || '';
}

export async function getAdminAttachments(filters: AdminFilters): Promise<AdminAttachmentsPage> {
  const { supabase } = await staffClient(['admin']);
  let query = supabase
    .from('attachments')
    .select(`${ATTACHMENT_COLUMNS}, lessons(title, sections(title)), classes(name)`)
    .order('created_at', { ascending: false })
    .limit(ADMIN_ATTACHMENTS_LIMIT + 1);
  if (filters.lesson) query = query.eq('lesson_id', filters.lesson);
  if (filters.class) query = query.eq('class_id', filters.class);
  if (filters.kid) query = query.eq('kid_id', filters.kid);

  const [list, lessons, classes, kidIds] = await Promise.all([
    query,
    supabase.from('lessons').select('id, title, position, sections(title, position)'),
    supabase.from('classes').select('id, name').order('name'),
    supabase.from('attachments').select('kid_id').not('kid_id', 'is', null).limit(1000),
  ]);
  if (list.error) throw fromDbError('attachments.admin_list', list.error);
  if (lessons.error) throw fromDbError('attachments.admin_lessons', lessons.error);
  if (classes.error) throw fromDbError('attachments.admin_classes', classes.error);
  if (kidIds.error) throw fromDbError('attachments.admin_kids', kidIds.error);

  const rows = z.array(rowSchema).parse(list.data);
  const people = [
    ...new Set([
      ...rows.flatMap((r) => [r.kid_id, r.created_by]),
      ...kidIds.data.map((k) => k.kid_id),
    ]),
  ].filter((v): v is string => v !== null);
  const names = new Map<string, string>();
  if (people.length > 0) {
    const res = await supabase
      .from('profiles')
      .select('id, display_name, username')
      .in('id', people);
    if (res.error) throw fromDbError('attachments.admin_people', res.error);
    for (const p of res.data) names.set(p.id, personName(p));
  }

  const shown: AdminAttachmentRow[] = rows.slice(0, ADMIN_ATTACHMENTS_LIMIT).map((r) => ({
    id: r.id,
    kind: r.kind,
    name: r.kind === 'link' ? (r.url ?? '') : (r.file_name ?? ''),
    sizeBytes: r.size_bytes,
    lesson: r.lessons ? pathText(r.lessons.sections.title, r.lessons.title) : '',
    forWhom: r.kid_id
      ? { kind: 'kid', name: names.get(r.kid_id) ?? '' }
      : r.classes
        ? { kind: 'class', name: r.classes.name }
        : { kind: 'everyone' },
    author: r.created_by ? (names.get(r.created_by) ?? '') : '',
    createdAt: r.created_at,
  }));

  const lessonOptions: Option[] = [...lessons.data]
    .sort(
      (a, b) =>
        (a.sections?.position ?? 0) - (b.sections?.position ?? 0) || a.position - b.position,
    )
    .map((l) => ({ id: l.id, label: pathText(l.sections?.title ?? '', l.title) }));
  const kidOptions: Option[] = [...new Set(kidIds.data.map((k) => k.kid_id))]
    .filter((v): v is string => v !== null)
    .map((id) => ({ id, label: names.get(id) ?? '' }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return {
    filters,
    rows: shown,
    more: rows.length > ADMIN_ATTACHMENTS_LIMIT,
    lessons: lessonOptions,
    classes: classes.data.map((c) => ({ id: c.id, label: c.name })),
    kids: kidOptions,
  };
}
