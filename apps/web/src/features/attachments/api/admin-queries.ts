// Reads of the admins' attachments page, with the admin's own session: RLS lets admins read
// every attachment, lesson, class and profile. Names come from profiles (a kid's first name and
// username, staff display names).

import 'server-only';
import { attachmentSchema, ATTACHMENT_COLUMNS } from '@ig-skool/shared';
import { z } from 'zod';

import { canReach, getCurrentStaff } from '@/lib/access';
import { readAllRows } from '@/lib/data/all-rows';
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

const person = z.object({ display_name: z.string().nullable(), username: z.string().nullable() });
const rowSchema = attachmentSchema.extend({
  lessons: z
    .object({
      title: z.string(),
      sections: z.object({ title: z.string(), book: z.string().nullish() }),
    })
    .nullable(),
  classes: z.object({ name: z.string() }).nullable(),
  kid: person.nullable(),
  author: person.nullable(),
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

// The rows' names come embedded with them (one request, however many people), and each option
// list is read in pages, so a list past the Data API's 1,000 rows per request stays whole.
const LIST_COLUMNS = `${ATTACHMENT_COLUMNS}, lessons(title, sections(title, book)), classes(name),
  kid:profiles!attachments_kid_id_fkey(display_name, username),
  author:profiles!attachments_created_by_fkey(display_name, username)`;

export async function getAdminAttachments(filters: AdminFilters): Promise<AdminAttachmentsPage> {
  const { supabase } = await staffClient(['admin']);
  let query = supabase
    .from('attachments')
    .select(LIST_COLUMNS)
    .order('created_at', { ascending: false })
    .order('id')
    .limit(ADMIN_ATTACHMENTS_LIMIT + 1);
  if (filters.lesson) query = query.eq('lesson_id', filters.lesson);
  if (filters.class) query = query.eq('class_id', filters.class);
  if (filters.kid) query = query.eq('kid_id', filters.kid);

  const [list, lessons, classes, kids] = await Promise.all([
    query,
    readAllRows('attachments.admin_lessons', (from, to) =>
      supabase
        .from('lessons')
        .select('id, title, position, sections(title, book, position)', { count: 'exact' })
        .order('id')
        .range(from, to),
    ),
    readAllRows('attachments.admin_classes', (from, to) =>
      supabase
        .from('classes')
        .select('id, name', { count: 'exact' })
        .order('name')
        .order('id')
        .range(from, to),
    ),
    // Each kid with an attachment of their own, once, with their names (SQL, admins only).
    readAllRows('attachments.admin_kids', (from, to) =>
      supabase.rpc('admin_attachment_kids', {}, { count: 'exact' }).order('kid_id').range(from, to),
    ),
  ]);
  if (list.error) throw fromDbError('attachments.admin_list', list.error);
  if (lessons.error) throw fromDbError('attachments.admin_lessons', lessons.error);
  if (classes.error) throw fromDbError('attachments.admin_classes', classes.error);
  if (kids.error) throw fromDbError('attachments.admin_kids', kids.error);

  const rows = z.array(rowSchema).parse(list.data);
  const shown: AdminAttachmentRow[] = rows.slice(0, ADMIN_ATTACHMENTS_LIMIT).map((r) => ({
    id: r.id,
    kind: r.kind,
    name: r.kind === 'link' ? (r.url ?? '') : (r.file_name ?? ''),
    sizeBytes: r.size_bytes,
    lesson: r.lessons
      ? pathText(r.lessons.sections.book ?? '', r.lessons.sections.title, r.lessons.title)
      : '',
    forWhom: r.kid_id
      ? { kind: 'kid', name: r.kid ? personName(r.kid) : '' }
      : r.classes
        ? { kind: 'class', name: r.classes.name }
        : { kind: 'everyone' },
    author: r.author ? personName(r.author) : '',
    createdAt: r.created_at,
  }));

  const lessonOptions: Option[] = [...lessons.data]
    .sort(
      (a, b) =>
        (a.sections?.position ?? 0) - (b.sections?.position ?? 0) || a.position - b.position,
    )
    .map((l) => ({
      id: l.id,
      label: pathText(l.sections?.book ?? '', l.sections?.title ?? '', l.title),
    }));
  const kidOptions: Option[] = kids.data
    .map((k) => ({ id: k.kid_id, label: personName(k) }))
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
