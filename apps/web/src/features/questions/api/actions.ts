'use server';

// Server actions of the question bank. Every input is parsed again here with the shared
// schemas; the browser's checks are only for comfort. Writes go through the database functions
// of the question_bank migration, under the editor's own RLS policies.

import { AppError, authoredQuestionSchema, type ErrorCode, type Json } from '@ig-skool/shared';
import { z } from 'zod';

import { failureOf, fromDbError } from '@/lib/results';
import { assessmentInputSchema } from '../model/assessment-form';
import { SEARCH_MAX } from '../model/filters';
import { checkImage, imageObjectName } from '../model/image';
import type { ActionResult, QuestionListRow, SavedItem } from '../model/types';
import { IMAGE_BUCKET, editorClient } from './client';
import { searchQuestions } from './queries';

const uuid = z.uuid();
const version = z.iso.datetime({ offset: true });
/** What save_question and save_assessment answer: the id and the new version. */
const savedSchema = z.object({ id: uuid, updated_at: version });

function savedItem(data: unknown): ActionResult<SavedItem> {
  const saved = savedSchema.safeParse(data);
  if (!saved.success) return failureOf(new AppError('internal'));
  return { ok: true, data: { id: saved.data.id, updatedAt: saved.data.updated_at } };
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
 * `version` (to update: the question's updated_at when the form was loaded; a question changed
 * since answers `conflict`), `question` (the authored question as JSON), `image` (a file) and
 * `removeImage` ("1").
 */
export async function saveQuestion(form: FormData): Promise<ActionResult<SavedItem>> {
  try {
    const supabase = await editorClient();
    const idText = form.get('id');
    const id = typeof idText === 'string' && idText ? uuid.safeParse(idText) : null;
    if (id && !id.success) return fail('bad_request');
    const expected = id ? version.safeParse(form.get('version')) : null;
    if (expected && !expected.success) return fail('bad_request');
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
    const { data: saved, error } = await supabase.rpc('save_question', {
      p_question: { ...question, image_path: imagePath } as Json,
      p_answer_key: answer_key as Json,
      p_solution_md: solution_md,
      ...(id && expected?.success ? { p_id: id.data, p_expected_updated_at: expected.data } : {}),
    });
    if (error) {
      if (newPath) await supabase.storage.from(IMAGE_BUCKET).remove([newPath]);
      // The question has a figure, which shows the old answer's numbers (docs/adr/0135).
      if (error.code === 'IG005') return fail('conflict', 'figureKey');
      throw fromDbError('saveQuestion', error);
    }
    if (oldPath && oldPath !== imagePath) {
      await supabase.storage.from(IMAGE_BUCKET).remove([oldPath]);
    }
    return savedItem(saved);
  } catch (error) {
    return failureOf(error);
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
    return failureOf(error);
  }
}

/**
 * Creates or updates a quiz or exam and its ordered questions. An update carries the version the
 * builder was loaded with; a quiz or exam changed since answers `conflict`.
 */
export async function saveAssessment(input: unknown): Promise<ActionResult<SavedItem>> {
  try {
    const parsed = assessmentInputSchema.safeParse(input);
    if (!parsed.success) return fail('bad_request');
    const { id, items, expected_updated_at: expected, ...assessment } = parsed.data;
    if (id && !expected) return fail('bad_request');
    const supabase = await editorClient();
    const { data, error } = await supabase.rpc('save_assessment', {
      p_assessment: assessment as Json,
      p_questions: items as Json,
      ...(id && expected ? { p_id: id, p_expected_updated_at: expected } : {}),
    });
    // One quiz and one exam per lesson, one published unit test per section (adr 0078).
    if (error?.code === '23505')
      return fail('conflict', assessment.section_id ? 'unitTaken' : 'lessonTaken');
    if (error?.code === 'IG001') return fail('conflict', 'keyRevealed');
    // The question rules: a slot's alternatives carry equal marks (docs/adr/0115), and a question
    // is in quizzes or in exams, never both. Both answer 23514; the builder names both.
    if (error?.code === '23514') return fail('bad_request', 'itemRules');
    if (error) throw fromDbError('saveAssessment', error);
    return savedItem(data);
  } catch (error) {
    return failureOf(error);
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
    return failureOf(error);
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
    return failureOf(error);
  }
}
