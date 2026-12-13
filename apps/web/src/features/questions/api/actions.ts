'use server';

// Server actions of the question bank. Every input is parsed again here with the shared
// schemas; the browser's checks are only for comfort. Writes go through the database functions
// of the question_bank migration, under the editor's own RLS policies.

import {
  authoredQuestionSchema,
  isAppError,
  parseLessonPack,
  type ErrorCode,
  type Json,
} from '@ig-skool/shared';
import { z } from 'zod';

import { assessmentInputSchema } from '../model/assessment-form';
import { SEARCH_MAX } from '../model/filters';
import { checkImage, imageObjectName } from '../model/image';
import type { ActionResult, QuestionListRow } from '../model/types';
import { IMAGE_BUCKET, editorClient, fromDbError } from './client';
import { searchQuestions } from './queries';

const uuid = z.uuid();

function failure(error: unknown): { ok: false; code: ErrorCode } {
  if (isAppError(error)) return { ok: false, code: error.code };
  return { ok: false, code: 'internal' };
}

const fail = (code: ErrorCode, field?: string) =>
  ({ ok: false, code, ...(field ? { field } : {}) }) as const;

async function readImage(value: FormDataEntryValue | null) {
  if (!(value instanceof File) || value.size === 0) return null;
  const bytes = new Uint8Array(await value.arrayBuffer());
  const check = checkImage(bytes);
  return check.ok ? { bytes, kind: check.kind } : 'invalid';
}

/**
 * Creates or updates a question with its key, and its image. FormData fields: `id` (to update),
 * `question` (the authored question as JSON), `image` (a file) and `removeImage` ("1").
 */
export async function saveQuestion(form: FormData): Promise<ActionResult<{ id: string }>> {
  try {
    const supabase = await editorClient();
    const idText = form.get('id');
    const id = typeof idText === 'string' && idText ? uuid.safeParse(idText) : null;
    if (id && !id.success) return fail('bad_request');
    const raw = form.get('question');
    if (typeof raw !== 'string' || raw.length > 200_000) return fail('bad_request');
    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      return fail('bad_request');
    }
    const parsed = authoredQuestionSchema.safeParse(json);
    if (!parsed.success) return fail('bad_request');
    const image = await readImage(form.get('image'));
    if (image === 'invalid') return fail('bad_request', 'image');

    let oldPath: string | null = null;
    if (id) {
      const { data, error } = await supabase
        .from('questions')
        .select('image_path')
        .eq('id', id.data)
        .maybeSingle();
      if (error) throw fromDbError('saveQuestion.read', error);
      if (!data) return fail('not_found');
      oldPath = data.image_path;
    }

    let newPath: string | null = null;
    if (image) {
      newPath = imageObjectName(crypto.randomUUID(), image.kind);
      const upload = await supabase.storage
        .from(IMAGE_BUCKET)
        .upload(newPath, image.bytes, { contentType: image.kind.contentType, upsert: false });
      if (upload.error) return fail('bad_request', 'image');
    }
    const imagePath = newPath ?? (form.get('removeImage') === '1' ? null : oldPath);

    const { answer_key, solution_md, ...question } = parsed.data;
    const { data: savedId, error } = await supabase.rpc('save_question', {
      p_question: { ...question, image_path: imagePath } as Json,
      p_answer_key: answer_key as Json,
      p_solution_md: solution_md,
      ...(id ? { p_id: id.data } : {}),
    });
    if (error) {
      if (newPath) await supabase.storage.from(IMAGE_BUCKET).remove([newPath]);
      throw fromDbError('saveQuestion', error);
    }
    if (oldPath && oldPath !== imagePath) {
      await supabase.storage.from(IMAGE_BUCKET).remove([oldPath]);
    }
    return { ok: true, data: { id: savedId } };
  } catch (error) {
    return failure(error);
  }
}

/** Deletes a question that no quiz or exam uses, with its image. */
export async function deleteQuestion(input: { id: string }): Promise<ActionResult> {
  try {
    const id = uuid.safeParse(input?.id);
    if (!id.success) return fail('bad_request');
    const supabase = await editorClient();
    const { data, error } = await supabase
      .from('questions')
      .delete()
      .eq('id', id.data)
      .select('image_path')
      .maybeSingle();
    if (error) throw fromDbError('deleteQuestion', error);
    if (!data) return fail('not_found');
    if (data.image_path) await supabase.storage.from(IMAGE_BUCKET).remove([data.image_path]);
    return { ok: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}

/** Creates or updates a quiz or exam and its ordered questions. */
export async function saveAssessment(input: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    const parsed = assessmentInputSchema.safeParse(input);
    if (!parsed.success) return fail('bad_request');
    const supabase = await editorClient();
    const { id, items, ...assessment } = parsed.data;
    const { data, error } = await supabase.rpc('save_assessment', {
      p_assessment: assessment as Json,
      p_questions: items as Json,
      ...(id ? { p_id: id } : {}),
    });
    if (error?.code === '23505') return fail('conflict', 'lessonTaken');
    if (error?.code === 'IG001') return fail('conflict', 'keyRevealed');
    if (error) throw fromDbError('saveAssessment', error);
    return { ok: true, data: { id: data } };
  } catch (error) {
    return failure(error);
  }
}

/** Deletes a quiz or exam. The database refuses when students have taken it. */
export async function deleteAssessment(input: { id: string }): Promise<ActionResult> {
  try {
    const id = uuid.safeParse(input?.id);
    if (!id.success) return fail('bad_request');
    const supabase = await editorClient();
    const { data, error } = await supabase
      .from('assessments')
      .delete()
      .eq('id', id.data)
      .select('id')
      .maybeSingle();
    if (error) throw fromDbError('deleteAssessment', error);
    if (!data) return fail('not_found');
    return { ok: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}

/** The builder's picker: questions of the bank that match the text. */
export async function findQuestions(input: {
  text: string;
}): Promise<ActionResult<QuestionListRow[]>> {
  try {
    const text = z.string().max(SEARCH_MAX).safeParse(input?.text);
    if (!text.success) return fail('bad_request');
    return { ok: true, data: await searchQuestions(text.data) };
  } catch (error) {
    return failure(error);
  }
}

/** Imports a lesson pack into a section as a new draft lesson. */
export async function importLessonPack(input: {
  sectionId: string;
  text: string;
}): Promise<ActionResult<{ lessonId: string; title: string }>> {
  try {
    const sectionId = uuid.safeParse(input?.sectionId);
    if (!sectionId.success) return fail('bad_request', 'section');
    if (typeof input.text !== 'string') return fail('bad_request');
    const pack = parseLessonPack(input.text);
    if (!pack.ok) return fail('bad_request', 'file');
    const supabase = await editorClient();
    const { data, error } = await supabase.rpc('import_lesson_pack', {
      p_section_id: sectionId.data,
      p_pack: pack.pack as Json,
    });
    if (error) throw fromDbError('importLessonPack', error);
    return { ok: true, data: { lessonId: data, title: pack.pack.lesson.title } };
  } catch (error) {
    return failure(error);
  }
}
