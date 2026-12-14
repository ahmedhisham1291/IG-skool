// Reads for the admin's class pages. Admins read every class, teacher and kid under RLS.

import 'server-only';
import { z } from 'zod';

import { readAllRows } from '@/lib/data/all-rows';
import { fromDbError } from '@/lib/results';
import type { AdminClassDetail, ClassListItem, Member, Option } from '../model/types';
import { staffClient } from '@/lib/data/staff-client';
import { ADMIN_ROLES } from './roles';

export async function listClassesForAdmin(): Promise<ClassListItem[]> {
  const { supabase } = await staffClient(ADMIN_ROLES);
  const { data, error } = await readAllRows('classes.admin_list', (from, to) =>
    supabase
      .from('classes')
      .select('id, name, subjects(title), profiles(display_name), class_members(count)', {
        count: 'exact',
      })
      .order('name')
      .order('id')
      .range(from, to),
  );
  if (error) throw fromDbError('classes.admin_list', error);
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    subjectTitle: row.subjects?.title ?? '',
    teacherName: row.profiles?.display_name ?? null,
    kidCount: row.class_members[0]?.count ?? 0,
  }));
}

export async function getClassForAdmin(id: string): Promise<AdminClassDetail | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const { supabase } = await staffClient(ADMIN_ROLES);
  const { data, error } = await supabase
    .from('classes')
    .select(
      'id, name, subject_id, teacher_id, subjects(title), class_members(kid_id, profiles(username, display_name))',
    )
    .eq('id', id)
    .maybeSingle();
  if (error) throw fromDbError('classes.admin_read', error);
  if (!data) return null;
  const members: Member[] = data.class_members
    .flatMap((m) =>
      m.profiles
        ? [
            {
              kidId: m.kid_id,
              username: m.profiles.username ?? '',
              displayName: m.profiles.display_name,
            },
          ]
        : [],
    )
    .sort((a, b) => a.username.localeCompare(b.username));
  return {
    id: data.id,
    name: data.name,
    subjectId: data.subject_id,
    subjectTitle: data.subjects?.title ?? '',
    teacherId: data.teacher_id,
    members,
  };
}

/** Subjects and active teachers for the class form. */
export async function getClassFormOptions(): Promise<{ subjects: Option[]; teachers: Option[] }> {
  const { supabase } = await staffClient(ADMIN_ROLES);
  const [subjects, teachers] = await Promise.all([
    readAllRows('classes.subjects', (from, to) =>
      supabase
        .from('subjects')
        .select('id, title', { count: 'exact' })
        .order('position')
        .order('id')
        .range(from, to),
    ),
    readAllRows('classes.teachers', (from, to) =>
      supabase
        .from('profiles')
        .select('id, display_name', { count: 'exact' })
        .eq('role', 'teacher')
        .is('deactivated_at', null)
        .order('display_name')
        .order('id')
        .range(from, to),
    ),
  ]);
  if (subjects.error) throw fromDbError('classes.subjects', subjects.error);
  if (teachers.error) throw fromDbError('classes.teachers', teachers.error);
  return {
    subjects: subjects.data.map((s) => ({ id: s.id, label: s.title })),
    teachers: teachers.data.map((t) => ({ id: t.id, label: t.display_name ?? '' })),
  };
}
