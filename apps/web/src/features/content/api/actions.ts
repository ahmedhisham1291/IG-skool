'use server';

// Server actions of the content tools. Each one checks that the caller is an editor or an
// admin, parses its input again, and writes through RLS with the caller's session; database
// triggers record every change in audit_log (docs/adr/0012).

import { AppError } from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';

import type { ServerSupabase } from '@/lib/supabase/server';
import { nextPosition } from '../model/order';
import {
  refused,
  failedBy,
  done,
  failed,
  removeFailureFrom,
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

import { editorSession } from './session';

const CONTENT_PATH = '/admin/content';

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
      .insert({ title: value.title, slug: value.slug, school_year: value.schoolYear, position })
      .select('id')
      .single();
  } else {
    const positions = await positionsOf(supabase, value);
    if (!positions) return failedBy(new AppError('internal'));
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
  if (result.error) return refused(result.error);
  refreshContent();
  return done({ id: result.data.id });
}

/** Rename a section, or change a subject's title, web address and school year. */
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
          .update({ title: value.title, slug: value.slug, school_year: value.schoolYear })
          .eq('id', value.id)
          .select('id')
      : await session.supabase
          .from('sections')
          .update({ title: value.title })
          .eq('id', value.id)
          .select('id');
  if (error) return refused(error);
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
  if (error) return refused(error);
  if (data.length === 0) return failed('not_found');
  refreshContent();
  return done(undefined);
}

/**
 * Store a new order in one transaction (reorder_content in SQL): every position or none. The ids
 * must be exactly the rows of that list, each once; a list that changed meanwhile is a conflict.
 */
export async function reorderContent(input: ReorderInput): Promise<ContentResult> {
  const parsed = reorderSchema.safeParse(input);
  if (!parsed.success) return failed('bad_request');
  const session = await editorSession();
  if (!session.ok) return session;
  const value = parsed.data;

  const { error } = await session.supabase.rpc('reorder_content', {
    p_kind: value.kind,
    p_ids: value.ids,
    ...(value.kind === 'subject' ? {} : { p_parent: value.parentId }),
  });
  if (error) return refused(error);
  refreshContent();
  return done(undefined);
}

/**
 * Save a lesson's title, summary, notes and lab, and set it to draft or published. The update
 * matches only the version the form was loaded with: a lesson changed since (by another editor
 * or the publishing pipeline) answers `conflict` and keeps its newer content (docs/adr/0058).
 */
export async function saveLesson(
  input: SaveLessonInput,
): Promise<ContentResult<{ updatedAt: string }>> {
  const parsed = saveLessonSchema.safeParse(input);
  if (!parsed.success) return failed('bad_request');
  const session = await editorSession();
  if (!session.ok) return session;
  const { id, title, summary, notesMd, labSlug, status, expectedUpdatedAt } = parsed.data;

  const { data, error } = await session.supabase
    .from('lessons')
    .update({ title, summary, notes_md: notesMd, lab_slug: labSlug || null, status })
    .eq('id', id)
    .eq('updated_at', expectedUpdatedAt)
    .select('updated_at');
  if (error) return refused(error);
  const row = data[0];
  if (!row) {
    const found = await session.supabase.from('lessons').select('id').eq('id', id).maybeSingle();
    if (found.error) return refused(found.error);
    return failed(found.data ? 'conflict' : 'not_found');
  }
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
  if (error) return refused(error, removeFailureFrom(error));
  if (data.length === 0) return failed('not_found');
  refreshContent();
  return done(undefined);
}
