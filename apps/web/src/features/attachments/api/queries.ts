// Reads for the attachments page, with the teacher's own session. The class goes through the
// classes feature's guard (a class that is not the caller's is null); RLS decides which
// attachments exist for them, and toItems keeps those of this class.

import 'server-only';
import { ATTACHMENT_COLUMNS, attachmentSchema } from '@ig-skool/shared';
import { z } from 'zod';

import { getClassRoster, kidLabel } from '@/features/classes';
import { readAllRows } from '@/lib/data/all-rows';
import { fromDbError } from '@/lib/results';
import { pathText } from '@/lib/utils';
import { toItems } from '../model/items';
import type { AttachmentsPage, LessonOption } from '../model/types';

export async function getAttachmentsPage(
  classId: string,
  lessonParam: string | undefined,
): Promise<AttachmentsPage | null> {
  const roster = await getClassRoster(classId);
  if (!roster) return null;
  const { client, info, members } = roster;
  const { supabase, staff } = client;
  const kids = members.map((m) => ({ id: m.kidId, name: kidLabel(m) }));

  // Live lessons of the class's subject (RLS gives teachers live ones; admins see drafts too).
  const lessonRows = await supabase
    .from('lessons')
    .select(
      'id, title, position, status, sections!inner(title, book, position, subject_id, published)',
    )
    .eq('sections.subject_id', info.subjectId)
    .eq('sections.published', true)
    .eq('status', 'published');
  if (lessonRows.error) throw fromDbError('attachments.lessons', lessonRows.error);
  const lessons: LessonOption[] = [...lessonRows.data]
    .sort((a, b) => a.sections.position - b.sections.position || a.position - b.position)
    .map((l) => ({
      id: l.id,
      title: l.title,
      sectionTitle: pathText(l.sections.book ?? '', l.sections.title),
    }));

  const lessonId = lessons.find((l) => l.id === lessonParam)?.id ?? lessons[0]?.id ?? null;
  if (!lessonId) return { info, kids, lessons, lessonId, items: [] };

  const { data, error } = await readAllRows('attachments.list', (from, to) =>
    supabase
      .from('attachments')
      .select(ATTACHMENT_COLUMNS, { count: 'exact' })
      .eq('lesson_id', lessonId)
      .order('created_at', { ascending: false })
      .order('id')
      .range(from, to),
  );
  if (error) throw fromDbError('attachments.list', error);
  const rows = z.array(attachmentSchema).parse(data);
  const items = toItems(rows, {
    classId,
    kids,
    userId: staff.id,
    isAdmin: staff.role === 'admin',
  });
  return { info, kids, lessons, lessonId, items };
}
