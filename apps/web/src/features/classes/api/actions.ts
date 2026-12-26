'use server';

// Server actions of the admin's class pages. Each parses its input again, checks the caller is
// an admin, and writes under RLS with the admin's session. Triggers check the roles of the
// teacher and the members and write every change to audit_log (migration classes_admin).

import { AppError } from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';

import { fail, failureOf, fromDbError, ok, type ActionResult } from '@/lib/results';
import { CLASS_ROUTES } from '../model/routes';
import {
  createClassSchema,
  idSchema,
  memberSchema,
  searchSchema,
  updateClassSchema,
} from '../model/schemas';
import type { CreateClassInput, KidMatch, MemberInput, UpdateClassInput } from '../model/types';
import { staffClient } from '@/lib/data/staff-client';
import { getFeatureSwitches } from '@/lib/feature-switches';
import { ADMIN_ROLES } from './roles';

/** An admin's client for making or filling classes: refused while `feature.teachers` is off, as
 * the database refuses the inserts (docs/adr/0124). Removing stays possible. */
async function classWriter() {
  const { supabase } = await staffClient(ADMIN_ROLES);
  if (!(await getFeatureSwitches(supabase)).teachers) throw new AppError('feature_off');
  return supabase;
}

function refresh() {
  revalidatePath(CLASS_ROUTES.admin, 'layout');
}

export async function createClass(input: CreateClassInput): Promise<ActionResult<{ id: string }>> {
  const parsed = createClassSchema.safeParse(input);
  if (!parsed.success) return fail('bad_request');
  try {
    const supabase = await classWriter();
    const { name, subjectId, teacherId } = parsed.data;
    const { data, error } = await supabase
      .from('classes')
      .insert({ name, subject_id: subjectId, teacher_id: teacherId })
      .select('id')
      .single();
    if (error) throw fromDbError('classes.create', error);
    refresh();
    return ok({ id: data.id });
  } catch (error) {
    return failureOf(error);
  }
}

export async function updateClass(input: UpdateClassInput): Promise<ActionResult> {
  const parsed = updateClassSchema.safeParse(input);
  if (!parsed.success) return fail('bad_request');
  try {
    const supabase = await classWriter();
    const { id, name, teacherId } = parsed.data;
    const { data, error } = await supabase
      .from('classes')
      .update({ name, teacher_id: teacherId })
      .eq('id', id)
      .select('id');
    if (error) throw fromDbError('classes.update', error);
    if (data.length === 0) return fail('not_found');
    refresh();
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}

export async function deleteClass(input: { id: string }): Promise<ActionResult> {
  const parsed = idSchema.safeParse(input);
  if (!parsed.success) return fail('bad_request');
  try {
    const { supabase } = await staffClient(ADMIN_ROLES);
    const { data, error } = await supabase
      .from('classes')
      .delete()
      .eq('id', parsed.data.id)
      .select('id');
    if (error) throw fromDbError('classes.delete', error);
    if (data.length === 0) return fail('not_found');
    refresh();
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}

/** Kids by username prefix or by their parent's exact email (admin_find_kids). */
export async function findKids(input: { query: string }): Promise<ActionResult<KidMatch[]>> {
  const parsed = searchSchema.safeParse(input);
  if (!parsed.success) return fail('bad_request');
  try {
    const { supabase } = await staffClient(ADMIN_ROLES);
    const { data, error } = await supabase.rpc('admin_find_kids', { p_query: parsed.data.query });
    if (error) throw fromDbError('classes.find_kids', error);
    return ok(
      data.map((row) => ({
        kidId: row.kid_id,
        username: row.username,
        displayName: row.display_name ?? null,
        parentName: row.parent_name ?? null,
      })),
    );
  } catch (error) {
    return failureOf(error);
  }
}

export async function addMember(input: MemberInput): Promise<ActionResult> {
  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) return fail('bad_request');
  try {
    const supabase = await classWriter();
    const { classId, kidId } = parsed.data;
    const { error } = await supabase
      .from('class_members')
      .upsert({ class_id: classId, kid_id: kidId }, { ignoreDuplicates: true });
    if (error) throw fromDbError('classes.add_member', error);
    refresh();
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}

export async function removeMember(input: MemberInput): Promise<ActionResult> {
  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) return fail('bad_request');
  try {
    const { supabase } = await staffClient(ADMIN_ROLES);
    const { classId, kidId } = parsed.data;
    const { data, error } = await supabase
      .from('class_members')
      .delete()
      .eq('class_id', classId)
      .eq('kid_id', kidId)
      .select('kid_id');
    if (error) throw fromDbError('classes.remove_member', error);
    if (data.length === 0) return fail('not_found');
    refresh();
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}
