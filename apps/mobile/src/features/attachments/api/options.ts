// What the "Add a file" form offers: live lessons by section, and the teacher's classes with
// their kids. RLS decides what is visible; the server checks the scope again on add.
import { z } from 'zod';
import { db, parseResult } from '@/lib/db';
import type { LessonGroup, TargetClass } from '../model/options';

const sectionRow = z.object({
  id: z.uuid(),
  title: z.string(),
  position: z.number(),
  subject: z.object({ position: z.number() }).nullable(),
  lessons: z.array(z.object({ id: z.uuid(), title: z.string(), position: z.number() })),
});

export async function fetchLessonGroups(): Promise<LessonGroup[]> {
  const result = await db()
    .from('sections')
    .select('id, title, position, subject:subjects(position), lessons(id, title, position)');
  const sections = parseResult(z.array(sectionRow), result, 'lesson choices');
  return sections
    .filter((s) => s.lessons.length > 0)
    .sort(
      (a, b) => (a.subject?.position ?? 0) - (b.subject?.position ?? 0) || a.position - b.position,
    )
    .map((s) => ({
      id: s.id,
      title: s.title,
      lessons: [...s.lessons]
        .sort((a, b) => a.position - b.position)
        .map(({ id, title }) => ({ id, title })),
    }));
}

const classRow = z.object({
  id: z.uuid(),
  name: z.string(),
  members: z.array(
    z.object({
      kid: z
        .object({
          id: z.uuid(),
          username: z.string(),
          display_name: z.string().nullable(),
          deactivated_at: z.string().nullable(),
        })
        .nullable(),
    }),
  ),
});

export async function fetchTargetClasses(teacherId: string): Promise<TargetClass[]> {
  const result = await db()
    .from('classes')
    .select(
      'id, name, members:class_members(kid:profiles!class_members_kid_id_fkey(id, username, display_name, deactivated_at))',
    )
    .eq('teacher_id', teacherId);
  const classes = parseResult(z.array(classRow), result, 'class choices');
  return classes
    .map((c) => ({
      id: c.id,
      name: c.name,
      kids: c.members.flatMap(({ kid }) =>
        kid && kid.deactivated_at === null
          ? [{ id: kid.id, name: kid.display_name?.trim() || kid.username, username: kid.username }]
          : [],
      ),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}
