'use server';

// Server actions of the content tools. Each one checks that the caller is an editor or an
// admin, parses its input again, and writes through RLS with the caller's session; database
// triggers record every change in audit_log (docs/adr/0012).

import { isAppError } from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';

import { getCurrentStaff } from '@/features/access';
import { createSupabaseServerClient, type ServerSupabase } from '@/lib/supabase/server';
import { nextPosition, positionUpdates, sameMembers } from '../model/order';
import {
  done,
  failed,
  failureFrom,
  type ContentFailure,
  type ContentResult,
} from '../model/result';
import {
  createSchema,
  publishSchema,
  removeSchema,
  renameSchema,
  reorderSchema,
  saveLessonSchema,
  type CreateInput,
  type PublishInput,
  type RemoveInput,
  type RenameInput,
  type ReorderInput,
  type SaveLessonInput,
} from '../model/schemas';

const CONTENT_PATH = '/admin/content';

type Session = { ok: true; supabase: ServerSupabase } | { ok: false; failure: ContentFailure };

/** An editor's or admin's Supabase client, or a refusal. */
async function editorSession(): Promise<Session> {
  try {
    const staff = await getCurrentStaff();
    if (!staff || (staff.role !== 'editor' && staff.role !== 'admin')) return failed('forbidden');
    return { ok: true, supabase: await createSupabaseServerClient() };
  } catch (error) {
    return failed(isAppError(error) ? error.code : 'internal');
  }
}

function refreshContent() {
  revalidatePath(CONTENT_PATH, 'layout');
}

async function positionsOf(
  supabase: ServerSupabase,
  input: Extract<CreateInput, { kind: 'section' | 'lesson' }>,
) {
  const { data, error } =
    input.kind === 'section'
      ? await supabase.from('sections').select('position').eq('subject_id', input.parentId)
      : await supabase.from('lessons').select('position').eq('section_id', input.parentId);
  return error ? null : data.map((row) => row.position);
}

/** Add a subject, a section to a subject, or a lesson to a section, at the end of its list. */
export async function createContent(input: CreateInput): Promise<ContentResult<{ id: string }>> {
  const parsed = createSchema.safeParse(input);
  if (!parsed.success) return failed('bad_request');
  const session = await editorSession();
  if (!session.ok) return session;
  const { supabase } = session;
  const value = parsed.data;

  let result;
  if (value.kind === 'subject') {
    const { data } = await supabase.from('subjects').select('position');
    const position = nextPosition((data ?? []).map((row) => row.position));
    result = await supabase
      .from('subjects')
      .insert({ title: value.title, slug: value.slug, position })
      .select('id')
      .single();
  } else {
    const positions = await positionsOf(supabase, value);
    if (!positions) return failed('internal');
    const position = nextPosition(positions);
    result =
      value.kind === 'section'
        ? await supabase
            .from('sections')
            .insert({ subject_id: value.parentId, title: value.title, position })
            .select('id')
            .single()
        : await supabase
            .from('lessons')
            .insert({ section_id: value.parentId, title: value.title, position })
            .select('id')
            .single();
  }
  if (result.error) return failed(failureFrom(result.error));
  refreshContent();
  return done({ id: result.data.id });
}

/** Rename a section, or change a subject's title and web address. */
export async function renameContent(input: RenameInput): Promise<ContentResult> {
  const parsed = renameSchema.safeParse(input);
  if (!parsed.success) return failed('bad_request');
  const session = await editorSession();
  if (!session.ok) return session;
  const value = parsed.data;

  const { data, error } =
    value.kind === 'subject'
      ? await session.supabase
          .from('subjects')
          .update({ title: value.title, slug: value.slug })
          .eq('id', value.id)
          .select('id')
      : await session.supabase
          .from('sections')
          .update({ title: value.title })
          .eq('id', value.id)
          .select('id');
  if (error) return failed(failureFrom(error));
  if (data.length === 0) return failed('not_found');
  refreshContent();
  return done(undefined);
}

/** Publish or hide a subject or a section. */
export async function setPublished(input: PublishInput): Promise<ContentResult> {
  const parsed = publishSchema.safeParse(input);
  if (!parsed.success) return failed('bad_request');
  const session = await editorSession();
  if (!session.ok) return session;
  const { kind, id, published } = parsed.data;

  const table = kind === 'subject' ? 'subjects' : 'sections';
  const { data, error } = await session.supabase
    .from(table)
    .update({ published })
    .eq('id', id)
    .select('id');
  if (error) return failed(failureFrom(error));
  if (data.length === 0) return failed('not_found');
  refreshContent();
  return done(undefined);
}

/** Store a new order. The ids must be exactly the rows of that list, each once. */
export async function reorderContent(input: ReorderInput): Promise<ContentResult> {
  const parsed = reorderSchema.safeParse(input);
  if (!parsed.success) return failed('bad_request');
  const session = await editorSession();
  if (!session.ok) return session;
  const { supabase } = session;
  const value = parsed.data;

  const table =
    value.kind === 'subject' ? 'subjects' : value.kind === 'section' ? 'sections' : 'lessons';
  const current =
    value.kind === 'subject'
      ? await supabase.from('subjects').select('id, position')
      : value.kind === 'section'
        ? await supabase.from('sections').select('id, position').eq('subject_id', value.parentId)
        : await supabase.from('lessons').select('id, position').eq('section_id', value.parentId);
  if (current.error) return failed(failureFrom(current.error));
  const rows = current.data;
  if (
    !sameMembers(
      value.ids,
      rows.map((row) => row.id),
    )
  )
    return failed('conflict');

  const updates = positionUpdates(value.ids, new Map(rows.map((row) => [row.id, row.position])));
  for (const { id, position } of updates) {
    const { error } = await supabase.from(table).update({ position }).eq('id', id);
    if (error) return failed(failureFrom(error));
  }
  refreshContent();
  return done(undefined);
}

/** Save a lesson's title, summary and notes, and set it to draft or published. */
export async function saveLesson(
  input: SaveLessonInput,
): Promise<ContentResult<{ updatedAt: string }>> {
  const parsed = saveLessonSchema.safeParse(input);
  if (!parsed.success) return failed('bad_request');
  const session = await editorSession();
  if (!session.ok) return session;
  const { id, title, summary, notesMd, status } = parsed.data;

  const { data, error } = await session.supabase
    .from('lessons')
    .update({ title, summary, notes_md: notesMd, status })
    .eq('id', id)
    .select('updated_at');
  if (error) return failed(failureFrom(error));
  const row = data[0];
  if (!row) return failed('not_found');
  refreshContent();
  return done({ updatedAt: row.updated_at });
}

/** Delete a subject, a section or a lesson, with everything under it. */
export async function removeContent(input: RemoveInput): Promise<ContentResult> {
  const parsed = removeSchema.safeParse(input);
  if (!parsed.success) return failed('bad_request');
  const session = await editorSession();
  if (!session.ok) return session;
  const { kind, id } = parsed.data;

  const table = kind === 'subject' ? 'subjects' : kind === 'section' ? 'sections' : 'lessons';
  const { data, error } = await session.supabase.from(table).delete().eq('id', id).select('id');
  if (error) return failed(failureFrom(error));
  if (data.length === 0) return failed('not_found');
  refreshContent();
  return done(undefined);
}
